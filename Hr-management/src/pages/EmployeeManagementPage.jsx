import { useMemo, useState } from 'react'
import Avatar from '../components/Avatar'
import Icon from '../components/Icon'

const PAGE_SIZE = 6
const blankEmployee = { name: '', email: '', role: '', department: '', status: 'Active', salary: '', phone: '', location: '', joined: '', leaveBalance: 18, photo: '' }

function EmployeeForm({ employee, departments, onSave, onCancel }) {
  const [values, setValues] = useState(employee ?? blankEmployee)
  const [error, setError] = useState('')

  function change(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  function photoChanged(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2_000_000) {
      setError('Choose an image smaller than 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setValues((current) => ({ ...current, photo: String(reader.result) }))
    reader.onerror = () => setError('The selected image could not be loaded.')
    reader.readAsDataURL(file)
  }

  function submit(event) {
    event.preventDefault()
    if (!values.name.trim() || !values.email.trim() || !values.role.trim() || !values.department) {
      setError('Complete all required fields.')
      return
    }
    if (!Number.isFinite(Number(values.salary)) || Number(values.salary) <= 0) {
      setError('Enter a salary greater than zero.')
      return
    }
    const saved = onSave({ ...values, name: values.name.trim(), email: values.email.trim().toLowerCase(), role: values.role.trim(), salary: Number(values.salary), leaveBalance: Number(values.leaveBalance) }, employee?.id)
    if (!saved) return
    onCancel()
  }

  return (
    <div className="modal-backdrop">
      <section className="employee-modal edit-employee-modal" role="dialog" aria-modal="true" aria-labelledby="employee-form-title">
        <button className="modal-close" onClick={onCancel} aria-label="Close form"><Icon name="close" /></button>
        <h2 id="employee-form-title">{employee ? 'Edit employee' : 'Add employee'}</h2>
        <form className="employee-form" onSubmit={submit}>
          <label className="photo-upload">Profile photo <input type="file" accept="image/*" onChange={photoChanged} />{values.photo && <img src={values.photo} alt="Employee preview" />}</label>
          <label>Full name<input name="name" value={values.name} onChange={change} maxLength="80" required /></label>
          <label>Work email<input name="email" type="email" value={values.email} onChange={change} maxLength="254" required /></label>
          <label>Job title<input name="role" value={values.role} onChange={change} maxLength="80" required /></label>
          <label>Department<select name="department" value={values.department} onChange={change} required><option value="">Select department</option>{departments.map((department) => <option key={department.id} value={department.name}>{department.name}</option>)}</select></label>
          <label>Status<select name="status" value={values.status} onChange={change}><option>Active</option><option>Inactive</option></select></label>
          <label>Annual salary<input name="salary" type="number" min="1" value={values.salary} onChange={change} required /></label>
          <label>Phone<input name="phone" value={values.phone} onChange={change} maxLength="30" /></label>
          <label>Location<input name="location" value={values.location} onChange={change} maxLength="80" /></label>
          <label>Leave balance (days)<input name="leaveBalance" type="number" min="0" value={values.leaveBalance} onChange={change} /></label>
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions"><button type="button" className="secondary-button" onClick={onCancel}>Cancel</button><button className="primary-button" type="submit">{employee ? 'Save changes' : 'Add employee'}</button></div>
        </form>
      </section>
    </div>
  )
}

export default function EmployeeManagementPage({ employees, departments, search, onSearchChange, onSave, onDelete, onView }) {
  const [department, setDepartment] = useState('All departments')
  const [status, setStatus] = useState('All statuses')
  const [sort, setSort] = useState('name')
  const [page, setPage] = useState(1)
  const [formEmployee, setFormEmployee] = useState(null)
  const [formOpen, setFormOpen] = useState(false)

  const filtered = useMemo(() => employees
    .filter((employee) => department === 'All departments' || employee.department === department)
    .filter((employee) => status === 'All statuses' || employee.status === status)
    .sort((a, b) => String(a[sort]).localeCompare(String(b[sort]))), [employees, department, status, sort])
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function save(employee) {
    const saved = onSave(employee, formEmployee?.id)
    if (!saved) return false
    setFormOpen(false)
    setFormEmployee(null)
    return true
  }

  return (
    <>
      <section className="panel">
        <div className="panel-heading">
          <div><h2>Employee directory <span className="count-badge">{filtered.length}</span></h2><p>Search, filter and manage employee records.</p></div>
          <button className="primary-button" onClick={() => { setFormEmployee(null); setFormOpen(true) }}><Icon name="plus" />Add employee</button>
        </div>
        <div className="toolbar">
          <label className="global-search"><Icon name="search" /><input value={search} onChange={(event) => { onSearchChange(event.target.value); setPage(1) }} placeholder="Search name, email or ID" /></label>
          <select aria-label="Filter by department" value={department} onChange={(event) => { setDepartment(event.target.value); setPage(1) }}><option>All departments</option>{departments.map((item) => <option key={item.id}>{item.name}</option>)}</select>
          <select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option>All statuses</option><option>Active</option><option>Inactive</option></select>
          <select aria-label="Sort employees" value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Sort: name</option><option value="department">Sort: department</option><option value="joined">Sort: start date</option></select>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>ID</th><th>Department / role</th><th>Status</th><th>Annual salary</th><th>Actions</th></tr></thead>
            <tbody>{pageItems.map((employee) => (
              <tr key={employee.id}>
                <td><button className="employee-link" onClick={() => onView(employee)}><Avatar name={employee.name} photo={employee.photo} /><span><strong>{employee.name}</strong><small>{employee.email}</small></span></button></td>
                <td>{employee.id}</td><td>{employee.department}<small className="table-subtext">{employee.role}</small></td>
                <td><span className={`status ${employee.status === 'Active' ? 'active' : 'inactive'}`}><i />{employee.status}</span></td>
                <td>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(employee.salary)}</td>
                <td className="row-actions"><button className="text-button" onClick={() => { setFormEmployee(employee); setFormOpen(true) }}>Edit</button><button className="text-button danger-text" onClick={() => onDelete(employee)}>Delete</button></td>
              </tr>
            ))}{pageItems.length === 0 && <tr><td className="empty-state" colSpan="6">No employees match these filters.</td></tr>}</tbody>
          </table>
        </div>
        <div className="pagination"><span>Showing {filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</span><div><button className="secondary-button" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><span>Page {currentPage} of {pageCount}</span><button className="secondary-button" disabled={currentPage >= pageCount} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>
      </section>
      {formOpen && <EmployeeForm employee={formEmployee} departments={departments} onSave={save} onCancel={() => setFormOpen(false)} />}
    </>
  )
}
