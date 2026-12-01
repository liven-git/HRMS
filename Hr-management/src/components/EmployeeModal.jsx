import Avatar from './Avatar'
import Icon from './Icon'

export default function EmployeeModal({ employee, onClose }) {
  if (!employee) return null

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="employee-modal" role="dialog" aria-modal="true" aria-labelledby="employee-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close employee details"><Icon name="close" /></button>
        <Avatar name={employee.name} size="large" photo={employee.photo} />
        <h2 id="employee-modal-title">{employee.name}</h2>
        <p className="modal-role">{employee.role} · {employee.department}</p>
        <div className="modal-details">
          <div><span>Employee ID</span><strong>{employee.id}</strong></div>
          <div><span>Status</span><strong><span className={`status ${employee.status === 'Active' ? 'active' : employee.status === 'Inactive' ? 'inactive' : 'leave'}`}><i />{employee.status}</span></strong></div>
          <div><span>Work email</span><strong><Icon name="mail" />{employee.email}</strong></div>
          <div><span>Phone</span><strong>{employee.phone || 'Not provided'}</strong></div>
          <div><span>Location</span><strong>{employee.location || 'Not provided'}</strong></div>
          <div><span>Annual salary</span><strong>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(employee.salary || 0)}</strong></div>
          <div><span>Date joined</span><strong>{employee.joined}</strong></div>
        </div>
        <button className="secondary-button modal-done" onClick={onClose}>Close</button>
      </section>
    </div>
  )
}
