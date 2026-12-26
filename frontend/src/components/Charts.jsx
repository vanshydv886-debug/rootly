// Two tiny pure-CSS charts. Bar sizes are just count / max count.
export function BarList({ items, labelKey, selected, onSelect }) {
  const max = Math.max(...items.map((i) => i.count), 1)
  return (
    <ul className="bars">
      {items.map((item) => (
        <li
          key={item[labelKey] + (item.category || '')}
          className={`${onSelect ? 'clickable' : ''} ${selected === item[labelKey] ? 'selected' : ''}`}
          onClick={() => onSelect?.(item[labelKey])}
        >
          <div className="bar-row">
            <span>{item[labelKey]}</span>
            <b>{item.count}</b>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(item.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function Trend({ items }) {
  const max = Math.max(...items.map((i) => i.count), 1)
  return (
    <div className="trend">
      {items.map((i) => (
        <div key={i.month} className="trend-col">
          <div className="trend-bar" style={{ height: `${(i.count / max) * 100}%` }} title={`${i.count} complaints`} />
          <span>{i.month.slice(5)}</span>
        </div>
      ))}
    </div>
  )
}
