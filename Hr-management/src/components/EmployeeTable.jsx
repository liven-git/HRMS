import Avatar from './Avatar'

export default function EmployeeTable({ employees, showActions = false, onView }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Employee ID</th>
            <th>Department</th>
            <th>Status</th>
            <th>Date joined</th>
            {showActions && <th><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td>
                <div className="employee-cell">
                  <Avatar name={employee.name} />
                  <div><strong>{employee.name}</strong><span>{employee.email}</span></div>
                </div>
              </td>
              <td className="muted">{employee.id}</td>
              <td><span className="department-cell">{employee.department}</span><span className="role-cell">{employee.role}</span></td>
              <td><span className={`status ${employee.status === 'Active' ? 'active' : 'leave'}`}><i />{employee.status}</span></td>
              <td className="muted">{employee.joined}</td>
              {showActions && <td><button className="text-button" onClick={() => onView(employee)}>View</button></td>}
            </tr>
          ))}
          {employees.length === 0 && <tr><td className="empty-state" colSpan={showActions ? 6 : 5}>No employees match your search.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}
