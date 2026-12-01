# HR Management System

A responsive React and Vite HR workspace for employee records, attendance, leave, payroll, departments, reports, and admin preferences.

## Run locally

```sh
npm install
npm run dev
```

Quality checks:

```sh
npm run lint
npm run build
```

## Modules

- **Dashboard:** workforce totals, attendance overview, department distribution, monthly hiring chart, and recent activity.
- **Employees:** create, edit, view, search, filter, sort, paginate, and delete employee records; optional profile images.
- **Attendance:** daily check-in/check-out, late and absent statuses, and daily/monthly history.
- **Leave management:** submit and approve/reject Casual, Sick, and Annual leave; calculate remaining balances.
- **Payroll:** generate monthly records, edit compensation components, track paid status, and print salary slips.
- **Reports & analytics:** department and workforce summaries, CSV download, and browser print-to-PDF.
- **Departments:** maintain departments, assign managers, and view employee counts.
- **Settings:** admin profile, browser-local password hash, in-app notifications, theme, and demo-data reset.

## Demo data and privacy

The app has no backend. Demo records and preferences are stored in this browser's `localStorage`; they are not shared with other users or devices. The initial demo password is `admin123` and can be changed in **Settings**. This client-side password is for demonstration only and is not an authentication boundary for production use.
