import { useState } from 'react'
import Avatar from '../components/Avatar'

export default function LeavePage({ employees, leaves, onApply, onDecision }) {
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (form.get('endDate') < form.get('startDate')) {
      setError('The end date must be on or after the start date.')
      return
    }
    const start = new Date(`${form.get('startDate')}T00:00:00`)
    const end = new Date(`${form.get('endDate')}T00:00:00`)
    const days = Math.floor((end - start) / 86400000) + 1
    const employee = employees.find((item) => item.id === form.get('employeeId'))
    const approvedDays = leaves
      .filter((leave) => leave.employeeId === employee?.id && leave.status === 'Approved')
      .reduce((total, leave) => total + leave.days, 0)
    if (!employee || days > employee.leaveBalance - approvedDays) {
      setError('The selected employee does not have enough leave balance.')
      return
    }
    onApply({ employeeId: employee.id, type: form.get('type'), startDate: form.get('startDate'), endDate: form.get('endDate'), days, reason: form.get('reason').trim(), status: 'Pending' })
    setError('')
    event.currentTarget.reset()
  }

  const balances = employees.map((employee) => {
    const taken = leaves.filter((leave) => leave.employeeId === employee.id && leave.status === 'Approved').reduce((total, leave) => total + leave.days, 0)
    return { ...employee, remaining: Math.max(0, employee.leaveBalance - taken) }
  })

  return (
    <>
      <section className="panel">
        <div className="panel-heading"><div><h2>Apply for leave</h2><p>Submit a leave request for an employee.</p></div></div>
        <form className="employee-form" onSubmit={submit}>
          <label>Employee<select name="employeeId" required defaultValue=""><option value="" disabled>Select employee</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}</select></label>
          <label>Leave type<select name="type" required><option>Casual</option><option>Sick</option><option>Annual</option></select></label>
          <label>Start date<input name="startDate" type="date" required /></label>
          <label>End date<input name="endDate" type="date" required /></label>
          <label className="form-wide">Reason<input name="reason" maxLength="200" required placeholder="Add a brief reason" /></label>
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions"><button className="primary-button">Submit request</button></div>
        </form>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Leave requests <span className="count-badge">{leaves.filter((item) => item.status === 'Pending').length} pending</span></h2><p>Review and action employee leave requests.</p></div></div>
        <div className="table-wrap"><table><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Days</th><th>Reason</th><th>Status / action</th></tr></thead><tbody>
          {leaves.map((leave) => {
            const employee = employees.find((item) => item.id === leave.employeeId)
            if (!employee) return null
            return <tr key={leave.id}><td><span className="employee-cell"><Avatar name={employee.name} photo={employee.photo} /><strong>{employee.name}</strong></span></td><td>{leave.type}</td><td>{leave.startDate} – {leave.endDate}</td><td>{leave.days}</td><td>{leave.reason}</td><td>{leave.status === 'Pending' ? <span className="row-actions"><button className="text-button" onClick={() => onDecision(leave, 'Approved')}>Approve</button><button className="text-button danger-text" onClick={() => onDecision(leave, 'Rejected')}>Reject</button></span> : <span className={`status ${leave.status === 'Approved' ? 'active' : 'inactive'}`}>{leave.status}</span>}</td></tr>
          })}
          {!leaves.length && <tr><td className="empty-state" colSpan="6">No leave requests yet.</td></tr>}
        </tbody></table></div>
      </section>
      <section className="panel"><div className="panel-heading"><div><h2>Leave balances</h2><p>Available days based on approved leave.</p></div></div><div className="balance-grid">{balances.map((employee) => <div className="balance-card" key={employee.id}><Avatar name={employee.name} photo={employee.photo} /><span><strong>{employee.name}</strong><small>{employee.department}</small></span><b>{employee.remaining} days</b></div>)}</div></section>
    </>
  )
}
