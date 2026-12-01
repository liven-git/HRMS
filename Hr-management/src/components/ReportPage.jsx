export default function ReportPage({ employees, departments }) {
  return (
    <section className="panel report-panel">
      <div className="panel-heading">
        <div><h2>Workforce report</h2><p>Current employee count by department.</p></div>
        <span className="report-period">All employees</span>
      </div>
      <div className="report-summary">
        <div><span>Total employees</span><strong>{employees.length}</strong></div>
        <div><span>Active</span><strong>{employees.filter((employee) => employee.status === 'Active').length}</strong></div>
        <div><span>On leave</span><strong>{employees.filter((employee) => employee.status === 'On leave').length}</strong></div>
      </div>
      <div className="report-departments">
        {Object.entries(departments).map(([department, count], index) => (
          <div className="report-department" key={department}>
            <div>
              <span className={`department-dot dot-${index % 5}`} />
              <strong>{department}</strong>
              <span>{count} {count === 1 ? 'employee' : 'employees'}</span>
            </div>
            <div className="bar-track"><span style={{ width: `${Math.max(8, (count / employees.length) * 100)}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  )
}
