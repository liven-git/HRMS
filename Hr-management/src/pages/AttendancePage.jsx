import { useMemo, useState } from 'react'
import Avatar from '../components/Avatar'
import { localDate } from '../utils/hrUtils'

export default function AttendancePage({ employees, attendance, leaves, onCheckIn, onCheckOut, onMarkAbsent }) {
  const [selectedDate, setSelectedDate] = useState(localDate())
  const [period, setPeriod] = useState('daily')
  
  const records = useMemo(() => attendance.filter((record) => (
    period === 'daily' ? record.date === selectedDate : record.date.startsWith(selectedDate.slice(0, 7))
  )), [attendance, selectedDate, period])
  const recordByEmployee = new Map(records.filter((record) => record.date === selectedDate).map((record) => [record.employeeId, record]))
  const onLeaveIds = new Set(leaves
    .filter((leave) => leave.status === 'Approved' && leave.startDate <= selectedDate && leave.endDate >= selectedDate)
    .map((leave) => leave.employeeId))
  const present = records.filter((record) => !onLeaveIds.has(record.employeeId) && ['Present', 'Late'].includes(record.status)).length
  const eligibleCount = period === 'daily'
    ? employees.filter((employee) => employee.status === 'Active' && !onLeaveIds.has(employee.id)).length
    : records.filter((record) => !onLeaveIds.has(record.employeeId)).length
  const attendancePercent = eligibleCount ? Math.round((present / eligibleCount) * 100) : 0
  const dailyEmployees = employees.filter((employee) => employee.status === 'Active')
  const canEditDay = selectedDate === localDate()

  return (
    <>
      <section className="metrics metrics-three">
        <article className="metric-card"><div className="metric-top"><span>Present in view</span></div><strong>{present}</strong><p>Present or late arrivals</p></article>
        <article className="metric-card"><div className="metric-top"><span>Absent in view</span></div><strong>{records.filter((record) => record.status === 'Absent').length}</strong><p>Not marked present</p></article>
        <article className="metric-card"><div className="metric-top"><span>Attendance rate</span></div><strong>{attendancePercent}%</strong><p>{period === 'daily' ? selectedDate : selectedDate.slice(0, 7)}</p></article>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div><h2>Attendance register</h2><p>Record check-ins and review attendance history.</p></div>
          <div className="toolbar-inline"><select value={period} onChange={(event) => setPeriod(event.target.value)}><option value="daily">Daily</option><option value="monthly">Monthly</option></select><input aria-label="Attendance date" type={period === 'daily' ? 'date' : 'month'} value={period === 'daily' ? selectedDate : selectedDate.slice(0, 7)} onChange={(event) => setSelectedDate(period === 'daily' ? event.target.value : `${event.target.value}-01`)} /></div>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Employee</th><th>Date</th><th>Check in</th><th>Check out</th><th>Status</th>{period === 'daily' && <th>Actions</th>}</tr></thead>
          <tbody>{(period === 'daily' ? dailyEmployees : records.map((record) => ({ ...record, employee: employees.find((employee) => employee.id === record.employeeId) })).filter((record) => record.employee)).map((item) => {
            const record = period === 'daily' ? recordByEmployee.get(item.id) : item
            const employee = period === 'daily' ? item : item.employee
            const onLeave = onLeaveIds.has(employee.id)
            const displayedStatus = onLeave ? 'On leave' : record?.status
            return <tr key={`${employee.id}-${record?.date ?? selectedDate}`}>
              <td><span className="employee-cell"><Avatar name={employee.name} photo={employee.photo} /><span><strong>{employee.name}</strong><small>{employee.department}</small></span></span></td>
              <td>{record?.date ?? selectedDate}</td><td>{record?.checkIn || '—'}</td><td>{record?.checkOut || '—'}</td>
              <td><span className={`status ${displayedStatus === 'Present' ? 'active' : displayedStatus === 'Late' ? 'warning' : displayedStatus === 'Absent' ? 'inactive' : displayedStatus === 'On leave' ? 'leave' : 'neutral'}`}><i />{displayedStatus || 'Not marked'}</span></td>
              {period === 'daily' && <td className="row-actions">{canEditDay && !onLeave && (record?.status === 'Absent' || !record ? <button className="text-button" onClick={() => onCheckIn(employee)}>Check in</button> : record.status !== 'On leave' && !record.checkOut ? <button className="text-button" onClick={() => onCheckOut(record)}>Check out</button> : null)}{canEditDay && !onLeave && (!record || record.status === 'Present' || record.status === 'Late') && <button className="text-button danger-text" onClick={() => onMarkAbsent(employee, record)}>Mark absent</button>}</td>}
            </tr>
          })}{!employees.length && <tr><td className="empty-state" colSpan="6">Add employees to record attendance.</td></tr>}</tbody>
        </table></div>
      </section>
    </>
  )
}
