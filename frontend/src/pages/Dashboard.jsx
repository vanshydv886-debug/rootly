import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { addComplaint, getComplaints, getInsights, getName, getStats, getToken } from '../api/client'
import { BarList, Trend } from '../components/Charts'
import Navbar from '../components/Navbar'
import './dashboard.css'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [complaints, setComplaints] = useState([])
  const [category, setCategory] = useState(null)
  const [insight, setInsight] = useState(null)
  const [insightLoading, setInsightLoading] = useState(false)
  const [form, setForm] = useState({ product: '', text: '' })
  const [message, setMessage] = useState('')

  const [version, setVersion] = useState(0) // bump this to reload the data

  useEffect(() => {
    Promise.all([getStats(), getComplaints()])
      .then(([s, c]) => {
        setStats(s)
        setComplaints(c)
      })
      .catch((err) => setMessage(err.message))
  }, [version])

  if (!getToken()) return <Navigate to="/login" />

  async function selectCategory(name) {
    setCategory(name)
    setInsight(null)
    setInsightLoading(true)
    try {
      setInsight(await getInsights(name))
    } catch (err) {
      setInsight({ error: err.message })
    } finally {
      setInsightLoading(false)
    }
  }

  async function submitComplaint(e) {
    e.preventDefault()
    setMessage('')
    try {
      const res = await addComplaint(form)
      setMessage(`Filed under "${res.category}", root cause: ${res.root_cause}`)
      setForm({ product: '', text: '' })
      setVersion(version + 1)
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <>
      <Navbar />
      <main className="dash">
        <h1>Hi {getName()}, here is what customers are saying</h1>

        {!stats ? (
          <p className="muted">{message || 'Loading…'}</p>
        ) : (
          <>
            <div className="grid-3">
              <div className="card stat"><small>Total complaints</small><strong>{stats.total}</strong></div>
              <div className="card stat"><small>Biggest category</small><strong>{stats.categories[0]?.category}</strong></div>
              <div className="card stat"><small>Top root cause</small><strong>{stats.root_causes[0]?.root_cause}</strong></div>
            </div>

            <div className="grid-2">
              <section className="card">
                <h3>Complaints by category</h3>
                <p className="muted small">Click a category to find its root causes.</p>
                <BarList items={stats.categories} labelKey="category" selected={category} onSelect={selectCategory} />
              </section>
              <section className="card">
                <h3>Top root causes</h3>
                <BarList items={stats.root_causes} labelKey="root_cause" />
              </section>
            </div>

            {category && (
              <section className="card insight">
                <h3>AI root-cause analysis: {category}</h3>
                {insightLoading && <p className="muted">Analyzing complaints…</p>}
                {insight?.error && <p className="error">{insight.error}</p>}
                {insight?.summary && (
                  <>
                    <p>{insight.summary}</p>
                    <ul>
                      {insight.root_causes?.map((r) => <li key={r.cause}><b>{r.count}×</b> {r.cause}</li>)}
                    </ul>
                    <p className="reco"><b>Recommended action:</b> {insight.recommendation}</p>
                  </>
                )}
              </section>
            )}

            <div className="grid-2">
              <section className="card">
                <h3>Complaints over time</h3>
                <Trend items={stats.trend} />
              </section>
              <section className="card">
                <h3>Add a complaint</h3>
                <form onSubmit={submitComplaint}>
                  <input placeholder="Product" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} required />
                  <textarea rows="3" placeholder="What did the customer say?" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} required />
                  <button className="btn btn-primary">Categorize with AI</button>
                </form>
                {message && <p className="muted small">{message}</p>}
              </section>
            </div>

            <section className="card">
              <h3>Recent complaints</h3>
              <table>
                <thead><tr><th>Product</th><th>Complaint</th><th>Category</th><th>Root cause</th></tr></thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr key={c.id}>
                      <td>{c.product}</td><td>{c.text}</td>
                      <td><span className="chip">{c.category}</span></td><td>{c.root_cause}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </>
  )
}
