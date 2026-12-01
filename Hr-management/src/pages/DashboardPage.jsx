import { useMemo, useState } from 'react'
import EmployeeTable from '../components/EmployeeTable'
import Icon from '../components/Icon'
import { localDate } from '../utils/hrUtils'

export default function Dashboard({ employees, departments, attendance, leaves, activities, onViewEmployee, onNavigate }) {
  const [chartMode, setChartMode] = useState('monthly')
  const today = localDate()
  const leaveIdsToday = new Set(leaves
    .filter((leave) => leave.status === 'Approved' && leave.startDate <= today && leave.endDate >= today)
    .map((leave) => leave.employeeId))
  const presentToday = attendance.filter((record) => record.date === today && !leaveIdsToday.has(record.employeeId) && ['Present', 'Late'].includes(record.status))
  const onLeave = leaveIdsToday.size
  const attendanceEligible = employees.filter((employee) => employee.status === 'Active' && !leaveIdsToday.has(employee.id)).length
  const attendanceRate = attendanceEligible ? Math.round((presentToday.length / attendanceEligible) * 100) : 0
  const monthlyHiring = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    return {
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      count: employees.filter((employee) => employee.joined?.slice(0, 7) === key).length,
    }
  }), [employees])
  const departmentStats = departments.map((department) => ({
    label: department.name,
    count: employees.filter((employee) => employee.department === department.name).length,
  }))
  const chartData = chartMode === 'monthly' ? monthlyHiring : departmentStats
  const chartMaximum = Math.max(1, ...chartData.map((item) => item.count))
  const recentEmployees = [...employees].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5)

  const metrics = [
    { label: 'Total employees', value: employees.length, icon: 'users', tone: 'purple', note: 'Current workforce' },
    { label: 'Active employees', value: employees.filter((item) => item.status === 'Active').length, icon: 'user', tone: 'green', note: 'Currently employed' },
    { label: 'Inactive employees', value: employees.filter((item) => item.status === 'Inactive').length, icon: 'user', tone: 'orange', note: 'Not currently active' },
    { label: 'Departments', value: departments.length, icon: 'grid', tone: 'blue', note: 'Across the organization' },
    { label: 'On leave today', value: onLeave, icon: 'userAdd', tone: 'orange', note: 'Approved leave' },
    { label: 'Present today', value: presentToday.length, icon: 'chart', tone: 'green', note: `${attendance.length} attendance records` },
  ]

  return (
    <>
      <section className="metrics dashboard-metrics" aria-label="Workforce summary">
        {metrics.map((metric) => <article className="metric-card" key={metric.label}>
          <div className="metric-top"><span>{metric.label}</span><span className={`metric-icon ${metric.tone}`}><Icon name={metric.icon} /></span></div>
          <strong>{metric.value}</strong><p>{metric.note}</p>
        </article>)}
      </section>
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div><h2>Employee statistics</h2><p>{chartMode === 'monthly' ? 'New hires by month · last six months' : 'Current headcount by department'}</p></div>
            <select aria-label="Chart data" value={chartMode} onChange={(event) => setChartMode(event.target.value)}><option value="monthly">Monthly hires</option><option value="departments">By department</option></select>
          </div>
          <div className="bar-chart" aria-label={chartMode === 'monthly' ? 'New employees by month' : 'Employees by department'}>
            {chartData.map((item) => <div className="chart-column" key={`${item.label}-${item.count}`} title={`${item.label}: ${item.count} ${chartMode === 'monthly' ? 'new hires' : item.count === 1 ? 'employee' : 'employees'}`}><strong>{item.count}</strong><span style={{ height: `${Math.max(4, item.count / chartMaximum * 100)}%` }} /><small>{item.label}</small></div>)}
          </div>
        </section>
        <section className="panel attendance-overview">
          <div className="panel-heading"><div><h2>Attendance overview</h2><p>Today · {today}</p></div><button className="text-button" onClick={() => onNavigate('attendance')}>View report</button></div>
          <div className="attendance-ring" style={{ '--attendance-value': `${attendanceRate}%` }}><div><strong>{attendanceRate}%</strong><small>attendance</small></div></div>
          <div className="attendance-key"><span><i className="dot-present" />Present <b>{presentToday.length}</b></span><span><i className="dot-leave" />On leave <b>{onLeave}</b></span><span><i className="dot-absent" />Other <b>{Math.max(0, employees.length - presentToday.length - onLeave)}</b></span></div>
        </section>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>Recent employees</h2><p>Latest additions to your team</p></div><button className="secondary-button" onClick={() => onNavigate('employees')}>View all</button></div>
          <EmployeeTable employees={recentEmployees} showActions onView={onViewEmployee} />
        </section>
        <section className="panel activity-panel">
          <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates in your workspace</p></div></div>
          <div className="activity-list">{activities.slice(0, 7).map((activity) => <div className="activity-item" key={activity.id}><span className="activity-icon"><Icon name="chart" /></span><span><strong>{activity.text}</strong><small>{new Date(activity.date).toLocaleString()}</small></span></div>)}
            {!activities.length && <div className="empty-state">Your recent activity will appear here.</div>}
          </div>
        </section>
      </div>
    </>
  )
}
