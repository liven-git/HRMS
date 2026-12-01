import { useMemo, useState } from 'react'
import Avatar from '../components/Avatar'
import { formatCurrency, getNetSalary, localDate } from '../utils/hrUtils'

export default function PayrollPage({ employees, payroll, onGenerate, onUpdate, onPaid }) {
  const [month, setMonth] = useState(localDate().slice(0, 7))
  const [editing, setEditing] = useState(null)
  const [selectedSlip, setSelectedSlip] = useState(null)
  const records = useMemo(() => payroll.filter((record) => record.month === month), [payroll, month])

  function save(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onUpdate(editing, {
      basic: Number(form.get('basic')),
      allowances: Number(form.get('allowances')),
      bonus: Number(form.get('bonus')),
      deductions: Number(form.get('deductions')),
    })
    setEditing(null)
  }

  function printSlip() {
    const cleanup = () => document.body.classList.remove('printing-slip')
    window.addEventListener('afterprint', cleanup, { once: true })
    document.body.classList.add('printing-slip')
    window.print()
  }

  return (
    <>
      <section className="metrics metrics-three">
        <article className="metric-card"><div className="metric-top"><span>Payroll employees</span></div><strong>{records.length}</strong><p>For {month}</p></article>
        <article className="metric-card"><div className="metric-top"><span>Net payroll</span></div><strong>{formatCurrency(records.reduce((sum, item) => sum + getNetSalary(item), 0))}</strong><p>Total take-home amount</p></article>
        <article className="metric-card"><div className="metric-top"><span>Paid records</span></div><strong>{records.filter((item) => item.paid).length}</strong><p>Of {records.length} employees</p></article>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div><h2>Payroll register</h2><p>Review monthly salary details and generate printable slips.</p></div>
          <div className="toolbar-inline"><input aria-label="Payroll month" type="month" value={month} onChange={(event) => setMonth(event.target.value)} /><button className="primary-button" onClick={() => onGenerate(month)}>Generate payroll</button></div>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Employee</th><th>Basic</th><th>Allowances</th><th>Bonus</th><th>Deductions</th><th>Net salary</th><th>Actions</th></tr></thead><tbody>
          {records.map((record) => {
            const employee = employees.find((item) => item.id === record.employeeId)
            if (!employee) return null
            return <tr key={record.id}>
              <td><span className="employee-cell"><Avatar name={employee.name} photo={employee.photo} /><span><strong>{employee.name}</strong><small>{employee.id}</small></span></span></td>
              <td>{formatCurrency(record.basic)}</td><td>{formatCurrency(record.allowances)}</td><td>{formatCurrency(record.bonus)}</td><td>{formatCurrency(record.deductions)}</td><td><strong>{formatCurrency(getNetSalary(record))}</strong></td>
              <td className="row-actions"><button className="text-button" onClick={() => setEditing(record)}>Edit</button><button className="text-button" onClick={() => onPaid(record)}>{record.paid ? 'Mark unpaid' : 'Mark paid'}</button><button className="text-button" onClick={() => setSelectedSlip(record)}>Print slip</button></td>
            </tr>
          })}
          {!records.length && <tr><td className="empty-state" colSpan="7">No payroll generated for this month. Generate a payroll to begin.</td></tr>}
        </tbody></table></div>
        {editing && <div className="modal-backdrop"><section className="employee-modal" role="dialog" aria-modal="true" aria-labelledby="payroll-edit-title">
          <h2 id="payroll-edit-title">Edit salary details</h2>
          <form className="employee-form" onSubmit={save}>
            {['basic', 'allowances', 'bonus', 'deductions'].map((field) => <label key={field}>{field[0].toUpperCase() + field.slice(1)}<input name={field} type="number" min="0" step="0.01" defaultValue={editing[field]} required /></label>)}
            <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Cancel</button><button className="primary-button">Save salary</button></div>
          </form>
        </section></div>}
      </section>
      {selectedSlip && (() => {
        const employee = employees.find((item) => item.id === selectedSlip.employeeId)
        if (!employee) return null
        return <div className="modal-backdrop"><section className="employee-modal slip-preview" role="dialog" aria-modal="true" aria-labelledby="salary-slip-title">
          <div className="salary-slip">
            <p>HRM ADMIN · PAY STATEMENT</p>
            <h2 id="salary-slip-title">Salary slip</h2>
            <p>{selectedSlip.month}</p>
            <hr />
            <p><strong>Employee:</strong> {employee.name} ({employee.id})</p>
            <p><strong>Department:</strong> {employee.department}</p>
            <hr />
            <p>Basic salary <strong>{formatCurrency(selectedSlip.basic)}</strong></p>
            <p>Allowances <strong>{formatCurrency(selectedSlip.allowances)}</strong></p>
            <p>Bonus <strong>{formatCurrency(selectedSlip.bonus)}</strong></p>
            <p>Deductions <strong>− {formatCurrency(selectedSlip.deductions)}</strong></p>
            <hr />
            <h3>Net pay <strong>{formatCurrency(getNetSalary(selectedSlip))}</strong></h3>
          </div>
          <div className="slip-actions no-print"><button className="secondary-button" onClick={() => setSelectedSlip(null)}>Close</button><button className="primary-button" onClick={printSlip}>Print salary slip</button></div>
        </section></div>
      })()}
    </>
  )
}
