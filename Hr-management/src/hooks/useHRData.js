import { useEffect, useState } from 'react'
import { createSeedData } from '../utils/seedData'

const STORAGE_KEY = 'hr-management-data-v1'

function readData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return createSeedData()
    const parsed = JSON.parse(saved)
    const defaults = createSeedData()
    return {
      ...defaults,
      ...parsed,
      employees: Array.isArray(parsed.employees) ? parsed.employees : defaults.employees,
      departments: Array.isArray(parsed.departments) ? parsed.departments : defaults.departments,
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : defaults.attendance,
      leaves: Array.isArray(parsed.leaves) ? parsed.leaves : defaults.leaves,
      payroll: Array.isArray(parsed.payroll) ? parsed.payroll : defaults.payroll,
      activities: Array.isArray(parsed.activities) ? parsed.activities : defaults.activities,
      settings: { ...defaults.settings, ...parsed.settings },
    }
  } catch {
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('hr-storage-error', { detail: 'Saved data could not be read. A fresh workspace was loaded.' }))
    }, 0)
    return createSeedData()
  }
}

export default function useHRData() {
  const [data, setData] = useState(readData)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      window.dispatchEvent(new CustomEvent('hr-storage-error', { detail: 'Changes could not be saved to this browser. Check available storage.' }))
    }
  }, [data])

  return [data, setData]
}
