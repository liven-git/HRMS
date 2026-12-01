import EmployeeTable from './EmployeeTable'

export function EmployeeListPage({ employees, onViewEmployee }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div><h2>Team members <span className="count-badge">{employees.length}</span></h2><p>A list of everyone in your organization.</p></div>
      </div>
      <EmployeeTable employees={employees} showActions onView={onViewEmployee} />
    </section>
  )
}

export function EmployeeDetailsPage({ employees, onViewEmployee }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div><h2>Team member directory</h2><p>Choose an employee to see their contact and role information.</p></div>
      </div>
      <EmployeeTable employees={employees} showActions onView={onViewEmployee} />
    </section>
  )
}
