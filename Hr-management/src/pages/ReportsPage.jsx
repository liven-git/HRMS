import { useMemo, useState } from 'react'
import { downloadCsv, formatCurrency, getNetSalary } from '../utils/hrUtils'

export default function ReportsPage({ employees, departments, attendance, leaves, payroll }) {
  const [report, setReport] = useState('Employees')
  const totals = useMemo(() => departments.map((department) => ({
    name: department.name,
    count: employees.filter((employee) => employee.department === department.name).length,
  })), [departments, employees])
  const rows = useMemo(() => {
    if (report === 'Departments') return [['Department', 'Employee count'], ...totals.map((item) => [item.name, item.count])]
    if (report === 'Attendance') return [['Employee ID', 'Date', 'Check in', 'Check out', 'Status'], ...attendance.map((item) => [item.employeeId, item.date, item.checkIn, item.checkOut, item.status])]
    if (report === 'Leave') return [['Employee ID', 'Type', 'Start date', 'End date', 'Days', 'Status'], ...leaves.map((item) => [item.employeeId, item.type, item.startDate, item.endDate, item.days, item.status])]
    if (report === 'Payroll') return [['Employee ID', 'Month', 'Basic', 'Allowances', 'Bonus', 'Deductions', 'Net'], ...payroll.map((item) => [item.employeeId, item.month, item.basic, item.allowances, item.bonus, item.deductions, getNetSalary(item)])]
    return [['Employee ID', 'Name', 'Email', 'Department', 'Role', 'Status', 'Salary'], ...employees.map((item) => [item.id, item.name, item.email, item.department, item.role, item.status, item.salary])]
  }, [report, totals, attendance, leaves, payroll, employees])

  return (
    <>
      <section className="metrics metrics-three">
        <article className="metric-card"><div className="metric-top"><span>Employees</span></div><strong>{employees.length}</strong><p>Across {departments.length} departments</p></article>
        <article className="metric-card"><div className="metric-top"><span>Attendance records</span></div><strong>{attendance.length}</strong><p>Recorded check-ins</p></article>
        <article className="metric-card"><div className="metric-top"><span>Payroll tracked</span></div><strong>{formatCurrency(payroll.reduce((sum, item) => sum + getNetSalary(item), 0))}</strong><p>Net amount across records</p></article>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Reports & analytics</h2><p>Explore workforce data and export records.</p></div><div className="toolbar-inline"><select value={report} onChange={(event) => setReport(event.target.value)}>{['Employees', 'Departments', 'Attendance', 'Leave', 'Payroll'].map((item) => <option key={item}>{item}</option>)}</select><button className="secondary-button" onClick={() => downloadCsv(`${report.toLowerCase()}-report.csv`, rows)}>Export CSV</button><button className="secondary-button" onClick={() => window.print()}>Print / PDF</button></div></div>
        <div className="report-departments">{totals.map((item) => <div className="report-department" key={item.name}><div><span className="department-dot dot-0" /><strong>{item.name}</strong><span>{item.count} {item.count === 1 ? 'employee' : 'employees'}</span></div><div className="bar-track"><span style={{ width: `${employees.length ? item.count / employees.length * 100 : 0}%` }} /></div></div>)}</div>
        <div className="table-wrap"><table><thead><tr>{rows[0].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{rows.slice(1).map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}{rows.length === 1 && <tr><td className="empty-state" colSpan={rows[0].length}>No records available for this report.</td></tr>}</tbody></table></div>
      </section>
    </>
  )
}
