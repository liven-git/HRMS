export default function ModulePage({ title, description, metrics }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div><h2>{title}</h2><p>{description}</p></div>
      </div>
      <div className="report-summary">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}
