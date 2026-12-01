import { useState } from 'react'
import Icon from '../components/Icon'

export default function DepartmentsPage({ departments, employees, onSave, onDelete }) {
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const department = { name: form.get('name').trim(), manager: form.get('manager'), description: form.get('description').trim() }
    if (!department.name) {
      setError('Department name is required.')
      return
    }
    const saved = onSave(department, editing?.id)
    if (!saved) return
    setError('')
    setEditing(null)
  }

  return (
    <>
      <section className="panel">
        <div className="panel-heading"><div><h2>Departments</h2><p>Organize your workforce and department leadership.</p></div><button className="primary-button" onClick={() => setEditing({})}><Icon name="plus" />Add department</button></div>
        <div className="department-cards">{departments.map((department) => {
          const count = employees.filter((employee) => employee.department === department.name).length
          const manager = employees.find((employee) => employee.name === department.manager)
          return <article className="department-card" key={department.id}>
            <div className="department-card-top"><span className="metric-icon purple"><Icon name="users" /></span><span className="row-actions"><button className="text-button" onClick={() => setEditing(department)}>Edit</button><button className="text-button danger-text" onClick={() => onDelete(department)}>Delete</button></span></div>
            <h3>{department.name}</h3><p>{department.description || 'No description provided.'}</p>
            <div className="department-card-foot">
              <span>{count} {count === 1 ? 'employee' : 'employees'}</span>
              <span>Manager: {manager?.name ?? 'Unassigned'}{manager && <small>{manager.email}</small>}</span>
            </div>
          </article>
        })}</div>
        {!departments.length && <div className="empty-state">No departments yet. Add one to organize your employees.</div>}
      </section>
      {editing && <div className="modal-backdrop"><section className="employee-modal" role="dialog" aria-modal="true" aria-labelledby="department-form-title">
        <button className="modal-close" onClick={() => { setEditing(null); setError('') }} aria-label="Close form">×</button>
        <h2 id="department-form-title">{editing.id ? 'Edit department' : 'Add department'}</h2>
        <form className="employee-form" onSubmit={submit}>
          <label>Department name<input name="name" defaultValue={editing.name ?? ''} required maxLength="80" /></label>
          <label>Department manager<select name="manager" defaultValue={editing.manager ?? ''}><option value="">Unassigned</option>{employees.map((employee) => <option key={employee.id}>{employee.name}</option>)}</select></label>
          <label className="form-wide">Description<input name="description" defaultValue={editing.description ?? ''} maxLength="200" /></label>
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Cancel</button><button className="primary-button">Save department</button></div>
        </form>
      </section></div>}
    </>
  )
}
