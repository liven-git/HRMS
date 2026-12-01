import Icon from './Icon'

export default function AddEmployeeForm({ formError, onSubmit, onCancel }) {
  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div><h2>Employee information</h2><p>Enter the new employee’s details below.</p></div>
      </div>
      <form className="employee-form" onSubmit={onSubmit}>
        <label>Full name<input name="name" placeholder="e.g. Jordan Lee" required maxLength="80" /></label>
        <label>Work email<input name="email" type="email" placeholder="name@company.com" required maxLength="254" /></label>
        <label>Job title<input name="role" placeholder="e.g. Product Manager" required maxLength="80" /></label>
        <label>Department
          <select name="department" required defaultValue="">
            <option value="" disabled>Select a department</option>
            {['Engineering', 'Design', 'Human Resources', 'Marketing', 'Finance', 'Operations', 'Sales'].map((department) => (
              <option key={department}>{department}</option>
            ))}
          </select>
        </label>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
          <button type="submit" className="primary-button"><Icon name="plus" />Save employee</button>
        </div>
      </form>
    </section>
  )
}
