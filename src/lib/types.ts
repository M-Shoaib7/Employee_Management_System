export interface Employee {
  id: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: 'Male' | 'Female' | 'Other';
    bloodGroup: string;
    address: {
      street: string;
      city: string;
      state: string;
      country: string;
      zip: string;
    };
    emergencyContact: {
      name: string;
      relation: string;
      phone: string;
    };
    nationalId: string;
    avatar?: string;
  };
  employmentInfo: {
    workEmail: string;
    department: string;
    designation: string;
    employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Intern';
    status: 'Active' | 'On Leave' | 'Terminated' | 'Probation';
    reportingManager?: string;
    workLocation: 'Office' | 'Remote' | 'Hybrid';
    joinDate: string;
    probationEndDate: string;
    terminationDate?: string;
  };
  compensation: {
    baseSalary: number;
    currency: string;
    payFrequency: 'Monthly' | 'Bi-weekly' | 'Weekly';
    benefits: {
      health: boolean;
      dental: boolean;
      vision: boolean;
      life: boolean;
      retirement: boolean;
    };
    bonusPercent: number;
  };
  documents: Array<{
    id: string;
    name: string;
    type: string;
    uploadedAt: string;
    url: string;
  }>;
  performanceScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  icon: string;
  headId: string;
  budget: number;
  budgetSpent: number;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day' | 'On Leave' | 'Holiday';
  hoursWorked?: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: 'Annual' | 'Sick' | 'Casual' | 'Maternity' | 'Paternity' | 'Unpaid';
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  createdAt: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewerId: string;
  quarter: string;
  year: number;
  scores: {
    communication: number;
    technical: number;
    leadership: number;
    teamwork: number;
    punctuality: number;
  };
  overallScore: number;
  feedback: string;
  goals: string;
  status: 'Scheduled' | 'Completed' | 'Overdue';
  reviewDate: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  month: string;
  year: number;
  baseSalary: number;
  allowances: number;
  deductions: number;
  bonus: number;
  netPay: number;
  status: 'Pending' | 'Processing' | 'Paid';
  paidAt?: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: 'High' | 'Medium' | 'Low';
  targetAudience: string;
  authorId: string;
  isPinned: boolean;
  createdAt: string;
}

export interface LeaveBalance {
  employeeId: string;
  annual: { total: number; used: number };
  sick: { total: number; used: number };
  casual: { total: number; used: number };
  maternity: { total: number; used: number };
  paternity: { total: number; used: number };
  unpaid: { total: number; used: number };
}

export interface CompanySettings {
  name: string;
  logo?: string;
  address: string;
  timezone: string;
  currency: string;
  fiscalYearStart: string;
  probationPeriod: number;
  noticePeriod: number;
  workingHours: number;
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
}
