import Avatar from './Avatar'
import Icon from './Icon'

const navGroups = [
  {
    label: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
      { id: 'employees', label: 'Employees', icon: 'users' },
      { id: 'attendance', label: 'Attendance', icon: 'chart' },
      { id: 'leave', label: 'Leave Management', icon: 'userAdd' },
      { id: 'payroll', label: 'Payroll', icon: 'mail' },
      { id: 'reports', label: 'Reports & Analytics', icon: 'chart' },
    ],
  },
  {
    label: 'ORGANIZATION',
    items: [
      { id: 'departments', label: 'Departments', icon: 'users' },
      { id: 'settings', label: 'Settings', icon: 'grid' },
    ],
  },
]

export default function Sidebar({ activePage, onNavigate, adminName = 'Alex Morgan', adminEmail = 'HR Administrator' }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="HRM Admin dashboard" onClick={(event) => { event.preventDefault(); onNavigate('dashboard') }}>
        <img className="brand-logo" src="/hrm-logo.svg" alt="" /><span>HRM <b>Admin</b></span>
      </a>
      <nav aria-label="Main navigation">
        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <p className="nav-label">{group.label}</p>
            {group.items.map((item) => (
              <button
                className={`nav-item ${activePage === item.id ? 'selected' : ''}`}
                key={item.id}
                onClick={() => onNavigate(item.id)}
              >
                <Icon name={item.icon} /><span>{item.label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <span className="help-badge">?</span><strong>Need help?</strong>
          <p>Our support team is here for you.</p>
          <button onClick={() => onNavigate('settings')}>Get support <span>↗</span></button>
        </div>
        <div className="profile">
          <Avatar name={adminName} />
          <span><strong>{adminName}</strong><small>{adminEmail}</small></span>
          <button aria-label="Open admin settings" onClick={() => onNavigate('settings')}>•••</button>
        </div>
      </div>
    </aside>
  )
}
