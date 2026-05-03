'use client';
import { useState, useEffect, useCallback } from 'react';
import { Employee, Department, AttendanceRecord, LeaveRequest, PerformanceReview, PayrollRecord, Announcement, LeaveBalance, CompanySettings } from '@/lib/types';
import { generateAllSeedData } from '@/lib/seed-data';

const STORAGE_KEYS = {
  employees: 'empire_employees',
  departments: 'empire_departments',
  attendance: 'empire_attendance',
  leaveRequests: 'empire_leave_requests',
  leaveBalances: 'empire_leave_balances',
  performance: 'empire_performance',
  payroll: 'empire_payroll',
  announcements: 'empire_announcements',
  settings: 'empire_settings',
  initialized: 'empire_initialized',
};

function getFromStorage<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage error:', e);
  }
}

// Initialize seed data once
export function initializeStore() {
  if (typeof window === 'undefined') return;
  const initialized = localStorage.getItem(STORAGE_KEYS.initialized);
  if (!initialized) {
    const data = generateAllSeedData();
    setToStorage(STORAGE_KEYS.employees, data.employees);
    setToStorage(STORAGE_KEYS.departments, data.departments);
    setToStorage(STORAGE_KEYS.attendance, data.attendance);
    setToStorage(STORAGE_KEYS.leaveRequests, data.leaveRequests);
    setToStorage(STORAGE_KEYS.leaveBalances, data.leaveBalances);
    setToStorage(STORAGE_KEYS.performance, data.performanceReviews);
    setToStorage(STORAGE_KEYS.payroll, data.payrollRecords);
    setToStorage(STORAGE_KEYS.announcements, data.announcements);
    setToStorage(STORAGE_KEYS.settings, {
      name: 'EmpireHR Inc.',
      address: '123 Business Ave, Tech City, TC 12345',
      timezone: 'UTC+5',
      currency: 'USD',
      fiscalYearStart: 'January',
      probationPeriod: 90,
      noticePeriod: 30,
      workingHours: 8,
    } as CompanySettings);
    localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  }
}

// Employee Store
export function useEmployeeStore() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    initializeStore();
    const data = getFromStorage<Employee[]>(STORAGE_KEYS.employees) || [];
    setEmployees(data);
    setIsLoaded(true);
  }, []);

  const addEmployee = useCallback((employee: Employee) => {
    setEmployees(prev => {
      const updated = [...prev, employee];
      setToStorage(STORAGE_KEYS.employees, updated);
      return updated;
    });
  }, []);

  const updateEmployee = useCallback((id: string, updates: Partial<Employee>) => {
    setEmployees(prev => {
      const updated = prev.map(e => e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e);
      setToStorage(STORAGE_KEYS.employees, updated);
      return updated;
    });
  }, []);

  const deleteEmployee = useCallback((id: string) => {
    setEmployees(prev => {
      const updated = prev.filter(e => e.id !== id);
      setToStorage(STORAGE_KEYS.employees, updated);
      return updated;
    });
  }, []);

  const getEmployee = useCallback((id: string) => {
    return employees.find(e => e.id === id);
  }, [employees]);

  const getEmployeesByDept = useCallback((dept: string) => {
    return employees.filter(e => e.employmentInfo.department === dept);
  }, [employees]);

  return { employees, isLoaded, addEmployee, updateEmployee, deleteEmployee, getEmployee, getEmployeesByDept };
}

// Department Store
export function useDepartmentStore() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = getFromStorage<Department[]>(STORAGE_KEYS.departments) || [];
    setDepartments(data);
    setIsLoaded(true);
  }, []);

  const addDepartment = useCallback((dept: Department) => {
    setDepartments(prev => {
      const updated = [...prev, dept];
      setToStorage(STORAGE_KEYS.departments, updated);
      return updated;
    });
  }, []);

  const updateDepartment = useCallback((id: string, updates: Partial<Department>) => {
    setDepartments(prev => {
      const updated = prev.map(d => d.id === id ? { ...d, ...updates } : d);
      setToStorage(STORAGE_KEYS.departments, updated);
      return updated;
    });
  }, []);

  const deleteDepartment = useCallback((id: string) => {
    setDepartments(prev => {
      const updated = prev.filter(d => d.id !== id);
      setToStorage(STORAGE_KEYS.departments, updated);
      return updated;
    });
  }, []);

  return { departments, isLoaded, addDepartment, updateDepartment, deleteDepartment };
}

// Attendance Store
export function useAttendanceStore() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = getFromStorage<AttendanceRecord[]>(STORAGE_KEYS.attendance) || [];
    setAttendance(data);
    setIsLoaded(true);
  }, []);

  const markAttendance = useCallback((record: AttendanceRecord) => {
    setAttendance(prev => {
      const existing = prev.findIndex(a => a.employeeId === record.employeeId && a.date === record.date);
      let updated: AttendanceRecord[];
      if (existing >= 0) {
        updated = prev.map((a, i) => i === existing ? record : a);
      } else {
        updated = [...prev, record];
      }
      setToStorage(STORAGE_KEYS.attendance, updated);
      return updated;
    });
  }, []);

  const getEmployeeAttendance = useCallback((employeeId: string) => {
    return attendance.filter(a => a.employeeId === employeeId);
  }, [attendance]);

  const getDateAttendance = useCallback((date: string) => {
    return attendance.filter(a => a.date === date);
  }, [attendance]);

  return { attendance, isLoaded, markAttendance, getEmployeeAttendance, getDateAttendance };
}

// Leave Store
export function useLeaveStore() {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const requests = getFromStorage<LeaveRequest[]>(STORAGE_KEYS.leaveRequests) || [];
    const balances = getFromStorage<LeaveBalance[]>(STORAGE_KEYS.leaveBalances) || [];
    setLeaveRequests(requests);
    setLeaveBalances(balances);
    setIsLoaded(true);
  }, []);

  const addLeaveRequest = useCallback((request: LeaveRequest) => {
    setLeaveRequests(prev => {
      const updated = [...prev, request];
      setToStorage(STORAGE_KEYS.leaveRequests, updated);
      return updated;
    });
  }, []);

  const updateLeaveRequest = useCallback((id: string, updates: Partial<LeaveRequest>) => {
    setLeaveRequests(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...updates } : r);
      setToStorage(STORAGE_KEYS.leaveRequests, updated);
      return updated;
    });
  }, []);

  const getEmployeeLeaves = useCallback((employeeId: string) => {
    return leaveRequests.filter(r => r.employeeId === employeeId);
  }, [leaveRequests]);

  const getEmployeeBalance = useCallback((employeeId: string) => {
    return leaveBalances.find(b => b.employeeId === employeeId);
  }, [leaveBalances]);

  return { leaveRequests, leaveBalances, isLoaded, addLeaveRequest, updateLeaveRequest, getEmployeeLeaves, getEmployeeBalance };
}

// Performance Store
export function usePerformanceStore() {
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = getFromStorage<PerformanceReview[]>(STORAGE_KEYS.performance) || [];
    setReviews(data);
    setIsLoaded(true);
  }, []);

  const addReview = useCallback((review: PerformanceReview) => {
    setReviews(prev => {
      const updated = [...prev, review];
      setToStorage(STORAGE_KEYS.performance, updated);
      return updated;
    });
  }, []);

  const updateReview = useCallback((id: string, updates: Partial<PerformanceReview>) => {
    setReviews(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...updates } : r);
      setToStorage(STORAGE_KEYS.performance, updated);
      return updated;
    });
  }, []);

  const getEmployeeReviews = useCallback((employeeId: string) => {
    return reviews.filter(r => r.employeeId === employeeId);
  }, [reviews]);

  return { reviews, isLoaded, addReview, updateReview, getEmployeeReviews };
}

// Payroll Store
export function usePayrollStore() {
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = getFromStorage<PayrollRecord[]>(STORAGE_KEYS.payroll) || [];
    setPayrollRecords(data);
    setIsLoaded(true);
  }, []);

  const addPayroll = useCallback((record: PayrollRecord) => {
    setPayrollRecords(prev => {
      const updated = [...prev, record];
      setToStorage(STORAGE_KEYS.payroll, updated);
      return updated;
    });
  }, []);

  const updatePayroll = useCallback((id: string, updates: Partial<PayrollRecord>) => {
    setPayrollRecords(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...updates } : r);
      setToStorage(STORAGE_KEYS.payroll, updated);
      return updated;
    });
  }, []);

  const getMonthPayroll = useCallback((month: string, year: number) => {
    return payrollRecords.filter(r => r.month === month && r.year === year);
  }, [payrollRecords]);

  const getEmployeePayroll = useCallback((employeeId: string) => {
    return payrollRecords.filter(r => r.employeeId === employeeId);
  }, [payrollRecords]);

  return { payrollRecords, isLoaded, addPayroll, updatePayroll, getMonthPayroll, getEmployeePayroll };
}

// Announcement Store
export function useAnnouncementStore() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = getFromStorage<Announcement[]>(STORAGE_KEYS.announcements) || [];
    setAnnouncements(data);
    setIsLoaded(true);
  }, []);

  const addAnnouncement = useCallback((ann: Announcement) => {
    setAnnouncements(prev => {
      const updated = [ann, ...prev];
      setToStorage(STORAGE_KEYS.announcements, updated);
      return updated;
    });
  }, []);

  const updateAnnouncement = useCallback((id: string, updates: Partial<Announcement>) => {
    setAnnouncements(prev => {
      const updated = prev.map(a => a.id === id ? { ...a, ...updates } : a);
      setToStorage(STORAGE_KEYS.announcements, updated);
      return updated;
    });
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements(prev => {
      const updated = prev.filter(a => a.id !== id);
      setToStorage(STORAGE_KEYS.announcements, updated);
      return updated;
    });
  }, []);

  return { announcements, isLoaded, addAnnouncement, updateAnnouncement, deleteAnnouncement };
}

// Settings Store
export function useSettingsStore() {
  const [settings, setSettings] = useState<CompanySettings>({
    name: 'EmpireHR Inc.',
    address: '123 Business Ave, Tech City, TC 12345',
    timezone: 'UTC+5',
    currency: 'USD',
    fiscalYearStart: 'January',
    probationPeriod: 90,
    noticePeriod: 30,
    workingHours: 8,
  });

  useEffect(() => {
    const data = getFromStorage<CompanySettings>(STORAGE_KEYS.settings);
    if (data) setSettings(data);
  }, []);

  const updateSettings = useCallback((updates: Partial<CompanySettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...updates };
      setToStorage(STORAGE_KEYS.settings, updated);
      return updated;
    });
  }, []);

  return { settings, updateSettings };
}
