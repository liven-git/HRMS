import { createId, localDate } from './hrUtils'

export function createSeedData() {
  const employees = [
    { id: 'EMP-1001', name: 'Olivia Rhye', role: 'Product Designer', department: 'Design', email: 'olivia@company.com', status: 'Active', joined: '2022-01-12', salary: 82000, phone: '+1 (415) 555-0101', location: 'San Francisco', leaveBalance: 18 },
    { id: 'EMP-1002', name: 'Phoenix Baker', role: 'Engineering Manager', department: 'Engineering', email: 'phoenix@company.com', status: 'Active', joined: '2021-03-08', salary: 128000, phone: '+1 (415) 555-0102', location: 'San Francisco', leaveBalance: 15 },
    { id: 'EMP-1003', name: 'Lana Steiner', role: 'Frontend Developer', department: 'Engineering', email: 'lana@company.com', status: 'Active', joined: '2023-06-21', salary: 96000, phone: '+1 (415) 555-0103', location: 'Remote', leaveBalance: 20 },
    { id: 'EMP-1004', name: 'Demi Wilkinson', role: 'People Operations', department: 'Human Resources', email: 'demi@company.com', status: 'Active', joined: '2020-09-14', salary: 78000, phone: '+1 (415) 555-0104', location: 'New York', leaveBalance: 12 },
    { id: 'EMP-1005', name: 'Candice Wu', role: 'Marketing Manager', department: 'Marketing', email: 'candice@company.com', status: 'Active', joined: '2022-02-03', salary: 105000, phone: '+1 (415) 555-0105', location: 'New York', leaveBalance: 16 },
  ]
  const today = localDate()
  const departments = [
    { id: createId(), name: 'Design', manager: 'Olivia Rhye', description: 'Product and brand design' },
    { id: createId(), name: 'Engineering', manager: 'Phoenix Baker', description: 'Software engineering' },
    { id: createId(), name: 'Human Resources', manager: 'Demi Wilkinson', description: 'People and culture' },
    { id: createId(), name: 'Marketing', manager: 'Candice Wu', description: 'Growth and communications' },
  ]
  const attendance = employees.map((employee, index) => ({
    id: createId(),
    employeeId: employee.id,
    date: today,
    checkIn: index === 2 ? '09:18' : '08:55',
    checkOut: '',
    status: index === 2 ? 'Late' : 'Present',
  }))
  const month = today.slice(0, 7)
  const payroll = employees.map((employee) => ({
    id: createId(),
    employeeId: employee.id,
    month,
    basic: employee.salary / 12,
    allowances: 350,
    bonus: 0,
    deductions: 125,
    paid: false,
  }))
  return {
    employees,
    departments,
    attendance,
    leaves: [],
    payroll,
    activities: [{ id: createId(), text: 'Your HR workspace is ready.', date: new Date().toISOString() }],
    settings: { adminName: 'Alex Morgan', adminEmail: 'alex@company.com', notifications: true, theme: 'light', passwordHash: '' },
  }
}
