"""Dashboard data, adding complaints, and AI root-cause insights. All routes need login."""
from fastapi import APIRouter, Depends, HTTPException

from app.auth import current_user_id
from app.db import get_db
from app.schemas import ComplaintRequest, InsightRequest
from app.services import ai
from app.services.llm import LLMError

router = APIRouter(dependencies=[Depends(current_user_id)])


@router.get("/stats")
def stats(db=Depends(get_db)):
    def rows(sql):
        return [dict(r) for r in db.execute(sql).fetchall()]

    return {
        "total": db.execute("SELECT COUNT(*) FROM complaints").fetchone()[0],
        "categories": rows("SELECT category, COUNT(*) AS count FROM complaints GROUP BY category ORDER BY count DESC"),
        "products": rows("SELECT product, COUNT(*) AS count FROM complaints GROUP BY product ORDER BY count DESC LIMIT 5"),
        "root_causes": rows(
            "SELECT root_cause, category, COUNT(*) AS count FROM complaints "
            "GROUP BY root_cause, category ORDER BY count DESC LIMIT 6"
        ),
        "trend": rows(
            "SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS count "
            "FROM complaints GROUP BY month ORDER BY month"
        ),
    }


@router.get("/complaints")
def list_complaints(db=Depends(get_db)):
    cur = db.execute("SELECT * FROM complaints ORDER BY created_at DESC, id DESC LIMIT 50")
    return [dict(r) for r in cur.fetchall()]


@router.post("/complaints")
async def add_complaint(body: ComplaintRequest, db=Depends(get_db)):
    try:
        result = await ai.categorize(body.text)
    except LLMError as e:
        raise HTTPException(status_code=502, detail=str(e))
    cur = db.execute(
        "INSERT INTO complaints (product, text, category, root_cause) VALUES (?, ?, ?, ?)",
        (body.product, body.text, result["category"], result["root_cause"]),
    )
    db.commit()
    return {"id": cur.lastrowid, **result}


@router.post("/insights")
async def insights(body: InsightRequest, db=Depends(get_db)):
    cur = db.execute("SELECT text FROM complaints WHERE category = ? LIMIT 40", (body.category,))
    texts = [r["text"] for r in cur.fetchall()]
    if not texts:
        raise HTTPException(status_code=404, detail="No complaints in this category.")
    try:
        return await ai.find_root_causes(body.category, texts)
    except LLMError as e:
        raise HTTPException(status_code=502, detail=str(e))
