import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import AuthPage from './components/AuthPage'
import EmployeeModal from './components/EmployeeModal'
import PageHeading from './components/PageHeading'
import Sidebar from './components/Sidebar'
import Toast from './components/Toast'
import Topbar from './components/Topbar'
import AttendancePage from './pages/AttendancePage'
import Dashboard from './pages/DashboardPage'
import DepartmentsPage from './pages/DepartmentsPage'
import EmployeeManagementPage from './pages/EmployeeManagementPage'
import LeavePage from './pages/LeavePage'
import PayrollPage from './pages/PayrollPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'
import useHRData from './hooks/useHRData'
import { createId, localDate } from './utils/hrUtils'
import { createSeedData } from './utils/seedData'
import useAuth from './hooks/useAuth'
import useTheme from './hooks/useTheme'

const pageTitles = {
  dashboard: ['Dashboard', 'Your people operations at a glance.'],
  employees: ['Employees', 'Manage your workforce and employee records.'],
  attendance: ['Attendance', 'Track check-ins, working hours and attendance history.'],
  leave: ['Leave Management', 'Review requests, balances and leave history.'],
  payroll: ['Payroll', 'Manage monthly compensation and salary records.'],
  reports: ['Reports & Analytics', 'Explore and export workforce insights.'],
  departments: ['Departments', 'Manage teams, department leaders and assignments.'],
  settings: ['Admin Settings', 'Manage your profile and workspace preferences.'],
}

const routeTitles = {
  '/': 'dashboard',
  '/employees': 'employees',
  '/attendance': 'attendance',
  '/leave': 'leave',
  '/payroll': 'payroll',
  '/reports': 'reports',
  '/departments': 'departments',
  '/settings': 'settings',
}

function activity(text) {
  return { id: createId(), text, date: new Date().toISOString() }
}

export default function App() {
  const { user } = useAuth()
  const { theme } = useTheme()
  const location = useLocation()
  const routerNavigate = useNavigate()

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" onChangeMode={() => routerNavigate('/signup')} />} />
        <Route path="/signup" element={<AuthPage mode="signup" onChangeMode={() => routerNavigate('/login')} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  if (location.pathname === '/login' || location.pathname === '/signup') {
    return <Navigate to="/" replace />
  }
  return <Workspace theme={theme} />
}

function Workspace({ theme }) {
  const [data, setData] = useHRData()
  const location = useLocation()
  const routerNavigate = useNavigate()
  const { user, signOut } = useAuth()
  const activePage = routeTitles[location.pathname] ?? 'dashboard'
  const [search, setSearch] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [toast, setToast] = useState({ message: '', type: 'success' })
  const notify = useCallback((message, type = 'success') => {
    if (data.settings.notifications || type === 'error') setToast({ message, type })
  }, [data.settings.notifications])

  useEffect(() => {
    const handleStorageError = (event) => notify(event.detail, 'error')
    window.addEventListener('hr-storage-error', handleStorageError)
    return () => window.removeEventListener('hr-storage-error', handleStorageError)
  }, [notify])

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return data.employees
    return data.employees.filter((employee) =>
      [employee.id, employee.name, employee.role, employee.department, employee.email]
        .some((value) => String(value).toLowerCase().includes(query)),
    )
  }, [data.employees, search])

  function navigate(page) {
    const routes = {
      dashboard: '/',
      employees: '/employees',
      attendance: '/attendance',
      leave: '/leave',
      payroll: '/payroll',
      reports: '/reports',
      departments: '/departments',
      settings: '/settings',
    }
    routerNavigate(routes[page] ?? '/')
    setSearch('')
  }

  function searchEmployees(value) {
    setSearch(value)
    if (value && location.pathname !== '/employees') routerNavigate('/employees')
  }

  function saveEmployee(values, employeeId) {
    const duplicate = data.employees.some((employee) => employee.email.toLowerCase() === values.email.toLowerCase() && employee.id !== employeeId)
    if (duplicate) {
      notify('An employee with this email already exists.', 'error')
      return false
    }

    if (employeeId) {
      setData((current) => ({
        ...current,
        employees: current.employees.map((employee) => employee.id === employeeId ? { ...employee, ...values } : employee),
        departments: current.departments.map((department) => department.manager === current.employees.find((employee) => employee.id === employeeId)?.name
          ? { ...department, manager: values.name }
          : department),
        activities: [activity(`Updated employee profile for ${values.name}.`), ...current.activities].slice(0, 40),
      }))
      notify('Employee details updated.')
      return true
    }

    const nextNumber = Math.max(1000, ...data.employees.map((employee) => Number(String(employee.id).replace(/\D/g, '')) || 0)) + 1
    const employee = { ...values, id: `EMP-${nextNumber}`, joined: localDate() }
    setData((current) => ({
      ...current,
      employees: [employee, ...current.employees],
      activities: [activity(`Added ${employee.name} to ${employee.department}.`), ...current.activities].slice(0, 40),
    }))
    notify('Employee added successfully.')
    return true
  }

  function deleteEmployee(employee) {
    if (!window.confirm(`Delete ${employee.name}? Related attendance, leave and payroll records will also be removed.`)) return
    setData((current) => ({
      ...current,
      employees: current.employees.filter((item) => item.id !== employee.id),
      attendance: current.attendance.filter((item) => item.employeeId !== employee.id),
      leaves: current.leaves.filter((item) => item.employeeId !== employee.id),
      payroll: current.payroll.filter((item) => item.employeeId !== employee.id),
      departments: current.departments.map((item) => item.manager === employee.name ? { ...item, manager: '' } : item),
      activities: [activity(`Removed employee ${employee.name}.`), ...current.activities].slice(0, 40),
    }))
    if (selectedEmployee?.id === employee.id) setSelectedEmployee(null)
    notify('Employee and related records deleted.')
  }

  function markAttendance(employee, action) {
    const today = localDate()
    const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
    setData((current) => {
      const existing = current.attendance.find((item) => item.employeeId === employee.id && item.date === today)
      let updated
      if (action === 'in') {
        updated = { id: existing?.id ?? createId(), employeeId: employee.id, date: today, checkIn: time, checkOut: '', status: time > '09:00' ? 'Late' : 'Present' }
      } else if (action === 'out') {
        updated = { ...existing, checkOut: time }
      } else {
        updated = { id: existing?.id ?? createId(), employeeId: employee.id, date: today, checkIn: '', checkOut: '', status: 'Absent' }
      }
      const attendance = existing
        ? current.attendance.map((item) => item.id === existing.id ? updated : item)
        : [updated, ...current.attendance]
      return {
        ...current,
        attendance,
        activities: [activity(`${employee.name} was marked ${action === 'in' ? 'checked in' : action === 'out' ? 'checked out' : 'absent'}.`), ...current.activities].slice(0, 40),
      }
    })
    notify(action === 'in' ? `${employee.name} checked in.` : action === 'out' ? `${employee.name} checked out.` : `${employee.name} marked absent.`)
  }

  function applyLeave(leave) {
    setData((current) => ({
      ...current,
      leaves: [{ ...leave, id: createId(), submittedAt: new Date().toISOString() }, ...current.leaves],
      activities: [activity(`A ${leave.type.toLowerCase()} leave request was submitted.`), ...current.activities].slice(0, 40),
    }))
    notify('Leave request submitted.')
  }

  function decideLeave(leave, status) {
    if (status === 'Approved') {
      const employee = data.employees.find((item) => item.id === leave.employeeId)
      const approvedDays = data.leaves
        .filter((item) => item.employeeId === leave.employeeId && item.status === 'Approved')
        .reduce((total, item) => total + item.days, 0)
      if (!employee || leave.days > employee.leaveBalance - approvedDays) {
        notify('This request exceeds the employee’s remaining leave balance.', 'error')
        return
      }
    }
    setData((current) => ({
      ...current,
      leaves: current.leaves.map((item) => item.id === leave.id ? { ...item, status } : item),
      activities: [activity(`Leave request ${status.toLowerCase()} for ${current.employees.find((employee) => employee.id === leave.employeeId)?.name ?? 'an employee'}.`), ...current.activities].slice(0, 40),
    }))
    notify(`Leave request ${status.toLowerCase()}.`)
  }

  function saveDepartment(values, departmentId) {
    const duplicate = data.departments.some((department) => department.name.toLowerCase() === values.name.toLowerCase() && department.id !== departmentId)
    if (duplicate) {
      notify('A department with this name already exists.', 'error')
      return false
    }
    setData((current) => {
      const departments = departmentId
        ? current.departments.map((department) => department.id === departmentId ? { ...department, ...values } : department)
        : [...current.departments, { ...values, id: createId() }]
      const previous = departmentId && current.departments.find((department) => department.id === departmentId)
      const employees = previous && previous.name !== values.name
        ? current.employees.map((employee) => employee.department === previous.name ? { ...employee, department: values.name } : employee)
        : current.employees
      return {
        ...current,
        departments,
        employees,
        activities: [activity(`${departmentId ? 'Updated' : 'Added'} department ${values.name}.`), ...current.activities].slice(0, 40),
      }
    })
    notify(departmentId ? 'Department updated.' : 'Department added.')
    return true
  }

  function deleteDepartment(department) {
    const count = data.employees.filter((employee) => employee.department === department.name).length
    if (count) {
      notify(`Move the ${count} assigned ${count === 1 ? 'employee' : 'employees'} before deleting this department.`, 'error')
      return
    }
    if (!window.confirm(`Delete the ${department.name} department?`)) return
    setData((current) => ({
      ...current,
      departments: current.departments.filter((item) => item.id !== department.id),
      activities: [activity(`Deleted department ${department.name}.`), ...current.activities].slice(0, 40),
    }))
    notify('Department deleted.')
  }

  function generatePayroll(month) {
    if (!month) {
      notify('Select a payroll month first.', 'error')
      return
    }
    const existing = new Set(data.payroll.filter((record) => record.month === month).map((record) => record.employeeId))
    const newRecords = data.employees.filter((employee) => !existing.has(employee.id)).map((employee) => ({
      id: createId(), employeeId: employee.id, month, basic: employee.salary / 12, allowances: 0, bonus: 0, deductions: 0, paid: false,
    }))
    if (!newRecords.length) {
      notify('Payroll already exists for all employees in this month.', 'error')
      return
    }
    setData((current) => ({
      ...current,
      payroll: [...newRecords, ...current.payroll],
      activities: [activity(`Generated payroll for ${month}.`), ...current.activities].slice(0, 40),
    }))
    notify(`Generated ${newRecords.length} payroll ${newRecords.length === 1 ? 'record' : 'records'}.`)
  }

  function updatePayroll(record, changes) {
    if (Object.values(changes).some((amount) => amount < 0 || !Number.isFinite(amount))) {
      notify('Salary amounts must be valid positive numbers.', 'error')
      return
    }
    setData((current) => ({
      ...current,
      payroll: current.payroll.map((item) => item.id === record.id ? { ...item, ...changes } : item),
      activities: [activity(`Updated payroll for ${record.employeeId}.`), ...current.activities].slice(0, 40),
    }))
    notify('Salary details updated.')
  }

  function togglePayrollPaid(record) {
    setData((current) => ({
      ...current,
      payroll: current.payroll.map((item) => item.id === record.id ? { ...item, paid: !item.paid } : item),
      activities: [activity(`Payroll ${record.paid ? 'marked unpaid' : 'marked paid'} for ${record.employeeId}.`), ...current.activities].slice(0, 40),
    }))
    notify(record.paid ? 'Payroll marked unpaid.' : 'Payroll marked paid.')
  }

  function resetWorkspace() {
    if (!window.confirm('Reset all HR demo data in this browser? This cannot be undone.')) return
    setData(createSeedData())
    setSearch('')
    setSelectedEmployee(null)
    notify('Demo workspace reset.')
  }

  const [pageTitle, pageSubtitle] = pageTitles[activePage] ?? pageTitles.dashboard

  return (
    <div className={`app-shell ${theme === 'dark' ? 'theme-dark' : ''}`}>
      <Sidebar activePage={activePage} onNavigate={navigate} adminName={user.name} adminEmail={user.email} onLogout={signOut} />
      <main className="main-content">
        <Topbar activeTitle={pageTitle} search={search} onSearchChange={searchEmployees} onNotifications={() => navigate('leave')} onLogout={signOut} />
        <div className="page-content">
          <PageHeading title={pageTitle} subtitle={pageSubtitle} showAction={false} />
          <Routes>
            <Route path="/" element={<Dashboard
              employees={data.employees}
              departments={data.departments}
              attendance={data.attendance}
              leaves={data.leaves}
              activities={data.activities}
              onViewEmployee={setSelectedEmployee}
              onNavigate={navigate}
            />} />
            <Route path="/employees" element={<EmployeeManagementPage
              employees={filteredEmployees}
              departments={data.departments}
              search={search}
              onSearchChange={setSearch}
              onSave={saveEmployee}
              onDelete={deleteEmployee}
              onView={setSelectedEmployee}
            />} />
            <Route path="/attendance" element={<AttendancePage
              employees={data.employees}
              attendance={data.attendance}
              leaves={data.leaves}
              onCheckIn={(employee) => markAttendance(employee, 'in')}
              onCheckOut={(record) => markAttendance(data.employees.find((employee) => employee.id === record.employeeId), 'out')}
              onMarkAbsent={(employee) => markAttendance(employee, 'absent')}
            />} />
            <Route path="/leave" element={<LeavePage employees={data.employees} leaves={data.leaves} onApply={applyLeave} onDecision={decideLeave} />} />
            <Route path="/payroll" element={<PayrollPage employees={data.employees} payroll={data.payroll} onGenerate={generatePayroll} onUpdate={updatePayroll} onPaid={togglePayrollPaid} />} />
            <Route path="/departments" element={<DepartmentsPage departments={data.departments} employees={data.employees} onSave={saveDepartment} onDelete={deleteDepartment} />} />
            <Route path="/reports" element={<ReportsPage employees={data.employees} departments={data.departments} attendance={data.attendance} leaves={data.leaves} payroll={data.payroll} />} />
            <Route path="/settings" element={<SettingsPage settings={data.settings} onUpdate={(settings) => setData((current) => ({ ...current, settings }))} onReset={resetWorkspace} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer className="footer">HR Workspace <span>•</span> Demo data is saved in this browser.</footer>
        </div>
      </main>
      <EmployeeModal employee={selectedEmployee} onClose={() => setSelectedEmployee(null)} />
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
    </div>
  )
}
