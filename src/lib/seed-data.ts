import { Employee, Department, AttendanceRecord, LeaveRequest, PerformanceReview, PayrollRecord, Announcement, LeaveBalance } from './types';
import { format, subDays, subMonths, addDays, parseISO } from 'date-fns';

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Customer Success'];

const DESIGNATIONS: Record<string, string[]> = {
  Engineering: ['Software Engineer', 'Senior Software Engineer', 'Lead Engineer', 'Engineering Manager', 'DevOps Engineer', 'QA Engineer'],
  Product: ['Product Manager', 'Senior Product Manager', 'Product Director', 'Product Analyst'],
  Design: ['UI Designer', 'UX Designer', 'Senior Designer', 'Design Lead', 'Brand Designer'],
  Marketing: ['Marketing Specialist', 'Content Writer', 'SEO Specialist', 'Marketing Manager', 'Growth Hacker'],
  Sales: ['Sales Representative', 'Account Executive', 'Sales Manager', 'Business Development Manager'],
  HR: ['HR Specialist', 'HR Manager', 'Recruiter', 'HR Business Partner', 'People Operations'],
  Finance: ['Financial Analyst', 'Accountant', 'Finance Manager', 'CFO', 'Payroll Specialist'],
  Operations: ['Operations Analyst', 'Operations Manager', 'Project Manager', 'Business Analyst'],
  Legal: ['Legal Counsel', 'Compliance Officer', 'Paralegal', 'Legal Manager'],
  'Customer Success': ['Customer Success Manager', 'Support Specialist', 'Account Manager', 'CS Director'],
};

const NAMES = [
  'Ahmed Hassan', 'Fatima Khan', 'Muhammad Ali', 'Aisha Malik', 'Omar Sheikh',
  'Zainab Ahmed', 'Ibrahim Qureshi', 'Maryam Raza', 'Yusuf Hussain', 'Sara Iqbal',
  'Bilal Chaudhry', 'Nadia Siddiqui', 'Hamza Butt', 'Amna Tariq', 'Usman Farooq',
  'Khadija Mir', 'Tariq Mehmood', 'Hira Shah', 'Asad Khan', 'Sana Baig',
  'Rizwan Ahmed', 'Maria Aziz', 'Imran Hassan', 'Ayesha Noor', 'Shahid Iqbal',
  'Rabia Malik', 'Faisal Raza', 'Sumera Ali', 'Kamran Sheikh', 'Zara Qureshi',
  'Danial Cooper', 'Emma Wilson', 'James Rodriguez', 'Sofia Chen', 'Michael Zhang',
  'Priya Sharma', 'David Kim', 'Ananya Patel', 'Lucas Martin', 'Isabella Lee',
  'Ethan Brown', 'Olivia Davis', 'Noah Taylor', 'Ava Thompson', 'Liam Anderson',
  'Mia Jackson', 'William White', 'Charlotte Harris', 'Benjamin Clark', 'Amelia Lewis',
];

const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'New York', 'London', 'Dubai', 'Toronto', 'Singapore'];
const COUNTRIES = ['Pakistan', 'USA', 'UK', 'UAE', 'Canada', 'Singapore'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const EMPLOYMENT_TYPES: ('Full-time' | 'Part-time' | 'Contract' | 'Intern')[] = ['Full-time', 'Full-time', 'Full-time', 'Part-time', 'Contract', 'Intern'];
const WORK_LOCATIONS: ('Office' | 'Remote' | 'Hybrid')[] = ['Office', 'Remote', 'Hybrid', 'Office', 'Hybrid'];
const GENDERS: ('Male' | 'Female' | 'Other')[] = ['Male', 'Female', 'Male', 'Female', 'Male'];
const RELATIONS = ['Spouse', 'Parent', 'Sibling', 'Friend', 'Parent'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): string {
  const time = start.getTime() + Math.random() * (end.getTime() - start.getTime());
  return new Date(time).toISOString().split('T')[0];
}

let empCounter = 1000;

export function generateEmployees(): Employee[] {
  const employees: Employee[] = [];
  const deptSizes: Record<string, number> = {
    Engineering: 12, Product: 5, Design: 4, Marketing: 4, Sales: 5,
    HR: 3, Finance: 4, Operations: 4, Legal: 3, 'Customer Success': 6
  };

  let nameIndex = 0;

  for (const dept of DEPARTMENTS) {
    const size = deptSizes[dept];
    for (let i = 0; i < size; i++) {
      empCounter++;
      const fullName = NAMES[nameIndex % NAMES.length];
      nameIndex++;
      const designation = randomItem(DESIGNATIONS[dept]);
      const joinDate = randomDate(new Date('2021-01-01'), new Date('2024-06-30'));
      const probationEndDate = new Date(parseISO(joinDate));
      probationEndDate.setDate(probationEndDate.getDate() + 90);

      const salaryRanges: Record<string, [number, number]> = {
        Engineering: [70000, 150000], Product: [80000, 140000], Design: [60000, 110000],
        Marketing: [50000, 90000], Sales: [55000, 100000], HR: [50000, 85000],
        Finance: [65000, 120000], Operations: [55000, 95000], Legal: [75000, 130000],
        'Customer Success': [45000, 80000],
      };
      const [minSal, maxSal] = salaryRanges[dept];
      const baseSalary = randomBetween(minSal / 1000, maxSal / 1000) * 1000;

      const statusOptions: ('Active' | 'On Leave' | 'Terminated' | 'Probation')[] = ['Active', 'Active', 'Active', 'Active', 'Active', 'On Leave', 'Probation'];
      const status = randomItem(statusOptions);

      const nameParts = fullName.toLowerCase().split(' ');
      const workEmail = `${nameParts[0]}.${nameParts[nameParts.length - 1]}@empirehr.com`;
      const city = randomItem(CITIES);
      const country = randomItem(COUNTRIES);

      const emp: Employee = {
        id: `EMP-${empCounter}`,
        personalInfo: {
          fullName,
          email: `${nameParts[0]}${randomBetween(10, 99)}@gmail.com`,
          phone: `+92-${randomBetween(300, 345)}-${randomBetween(1000000, 9999999)}`,
          dateOfBirth: randomDate(new Date('1985-01-01'), new Date('2000-12-31')),
          gender: randomItem(GENDERS),
          bloodGroup: randomItem(BLOOD_GROUPS),
          address: {
            street: `${randomBetween(1, 999)} Main Street`,
            city,
            state: city,
            country,
            zip: `${randomBetween(10000, 99999)}`,
          },
          emergencyContact: {
            name: NAMES[randomBetween(0, NAMES.length - 1)],
            relation: randomItem(RELATIONS),
            phone: `+92-${randomBetween(300, 345)}-${randomBetween(1000000, 9999999)}`,
          },
          nationalId: `${randomBetween(10000, 99999)}-${randomBetween(1000000, 9999999)}-${randomBetween(1, 9)}`,
          avatar: undefined,
        },
        employmentInfo: {
          workEmail,
          department: dept,
          designation,
          employmentType: i === 0 ? 'Full-time' : randomItem(EMPLOYMENT_TYPES),
          status,
          workLocation: randomItem(WORK_LOCATIONS),
          joinDate,
          probationEndDate: probationEndDate.toISOString().split('T')[0],
          reportingManager: undefined,
        },
        compensation: {
          baseSalary,
          currency: 'USD',
          payFrequency: 'Monthly',
          benefits: {
            health: Math.random() > 0.2,
            dental: Math.random() > 0.4,
            vision: Math.random() > 0.5,
            life: Math.random() > 0.3,
            retirement: Math.random() > 0.3,
          },
          bonusPercent: randomItem([0, 5, 8, 10, 12, 15]),
        },
        documents: [
          { id: `DOC-${randomBetween(1000, 9999)}`, name: 'Offer Letter', type: 'pdf', uploadedAt: joinDate, url: '#' },
          { id: `DOC-${randomBetween(1000, 9999)}`, name: 'NDA', type: 'pdf', uploadedAt: joinDate, url: '#' },
          { id: `DOC-${randomBetween(1000, 9999)}`, name: 'ID Proof', type: 'jpg', uploadedAt: joinDate, url: '#' },
        ],
        performanceScore: randomBetween(55, 98),
        createdAt: joinDate + 'T09:00:00Z',
        updatedAt: new Date().toISOString(),
      };

      employees.push(emp);
    }
  }

  // Set reporting managers
  employees.forEach((emp, idx) => {
    if (idx > 0) {
      const sameDepEmps = employees.filter(e => e.employmentInfo.department === emp.employmentInfo.department && e.id !== emp.id);
      if (sameDepEmps.length > 0) {
        emp.employmentInfo.reportingManager = sameDepEmps[0].id;
      }
    }
  });

  return employees;
}

export function generateDepartments(employees: Employee[]): Department[] {
  return DEPARTMENTS.map((dept, idx) => {
    const deptEmps = employees.filter(e => e.employmentInfo.department === dept);
    const head = deptEmps[0];
    const budget = randomBetween(300, 1500) * 1000;
    return {
      id: `DEPT-${(idx + 1).toString().padStart(3, '0')}`,
      name: dept,
      icon: ['⚙️', '📦', '🎨', '📣', '💼', '👥', '💰', '🔧', '⚖️', '🌟'][idx],
      headId: head?.id || '',
      budget,
      budgetSpent: Math.floor(budget * (0.4 + Math.random() * 0.5)),
      createdAt: '2020-01-01',
    };
  });
}

export function generateAttendance(employees: Employee[]): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const today = new Date();

  employees.forEach(emp => {
    for (let d = 0; d < 365; d++) {
      const date = subDays(today, d);
      const day = date.getDay();
      if (day === 0 || day === 6) continue; // Skip weekends

      const dateStr = format(date, 'yyyy-MM-dd');
      const rand = Math.random();
      let status: AttendanceRecord['status'] = 'Present';
      let checkIn: string | undefined;
      let checkOut: string | undefined;
      let hoursWorked: number | undefined;

      if (rand < 0.05) {
        status = 'Absent';
      } else if (rand < 0.12) {
        status = 'On Leave';
      } else if (rand < 0.18) {
        status = 'Late';
        const lateHour = randomBetween(10, 11);
        const lateMin = randomBetween(0, 59);
        checkIn = `${lateHour.toString().padStart(2, '0')}:${lateMin.toString().padStart(2, '0')}`;
        checkOut = `${randomBetween(18, 20).toString().padStart(2, '0')}:00`;
        hoursWorked = parseFloat((randomBetween(6, 8) + Math.random()).toFixed(1));
      } else if (rand < 0.22) {
        status = 'Half Day';
        checkIn = `09:${randomBetween(0, 30).toString().padStart(2, '0')}`;
        checkOut = `13:${randomBetween(0, 30).toString().padStart(2, '0')}`;
        hoursWorked = 4;
      } else {
        status = 'Present';
        const inHour = randomBetween(8, 9);
        const inMin = randomBetween(0, 59);
        checkIn = `${inHour.toString().padStart(2, '0')}:${inMin.toString().padStart(2, '0')}`;
        checkOut = `${randomBetween(17, 19).toString().padStart(2, '0')}:${randomBetween(0, 59).toString().padStart(2, '0')}`;
        hoursWorked = parseFloat((randomBetween(7, 9) + Math.random()).toFixed(1));
      }

      records.push({
        id: `ATT-${emp.id}-${dateStr}`,
        employeeId: emp.id,
        date: dateStr,
        checkIn,
        checkOut,
        status,
        hoursWorked,
      });
    }
  });

  return records;
}

export function generateLeaveRequests(employees: Employee[]): LeaveRequest[] {
  const requests: LeaveRequest[] = [];
  const types: LeaveRequest['type'][] = ['Annual', 'Sick', 'Casual', 'Annual', 'Sick'];
  const statuses: LeaveRequest['status'][] = ['Approved', 'Approved', 'Approved', 'Rejected', 'Pending'];

  employees.slice(0, 30).forEach((emp, idx) => {
    const numRequests = randomBetween(1, 4);
    for (let i = 0; i < numRequests; i++) {
      const fromDate = randomDate(subMonths(new Date(), 6), new Date());
      const days = randomBetween(1, 7);
      const toDateObj = addDays(parseISO(fromDate), days - 1);
      const toDate = format(toDateObj, 'yyyy-MM-dd');

      requests.push({
        id: `LVR-${randomBetween(10000, 99999)}`,
        employeeId: emp.id,
        type: randomItem(types),
        fromDate,
        toDate,
        days,
        reason: randomItem([
          'Family vacation', 'Medical appointment', 'Personal work',
          'Sick - fever and cold', 'Family emergency', 'Annual vacation',
          'Medical procedure', 'Child care', 'Home repairs', 'Wedding ceremony'
        ]),
        status: idx < 5 ? 'Pending' : randomItem(statuses),
        approvedBy: randomItem(employees).id,
        createdAt: subDays(parseISO(fromDate), randomBetween(3, 14)).toISOString(),
      });
    }
  });

  return requests;
}

export function generateLeaveBalances(employees: Employee[]): LeaveBalance[] {
  return employees.map(emp => ({
    employeeId: emp.id,
    annual: { total: 21, used: randomBetween(0, 15) },
    sick: { total: 10, used: randomBetween(0, 8) },
    casual: { total: 7, used: randomBetween(0, 5) },
    maternity: { total: 90, used: 0 },
    paternity: { total: 14, used: 0 },
    unpaid: { total: 30, used: randomBetween(0, 5) },
  }));
}

export function generatePerformanceReviews(employees: Employee[]): PerformanceReview[] {
  const reviews: PerformanceReview[] = [];
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  const currentYear = 2025;
  const reviewerIds = employees.slice(0, 10).map(e => e.id);

  employees.forEach(emp => {
    ['Q3', 'Q4'].forEach(quarter => {
      const year = quarter === 'Q4' ? currentYear - 1 : currentYear;
      const scores = {
        communication: randomBetween(6, 10),
        technical: randomBetween(6, 10),
        leadership: randomBetween(5, 10),
        teamwork: randomBetween(6, 10),
        punctuality: randomBetween(6, 10),
      };
      const overallScore = Math.round(
        (scores.communication + scores.technical + scores.leadership + scores.teamwork + scores.punctuality) / 5 * 10
      );

      reviews.push({
        id: `PRV-${randomBetween(10000, 99999)}`,
        employeeId: emp.id,
        reviewerId: randomItem(reviewerIds),
        quarter,
        year,
        scores,
        overallScore,
        feedback: randomItem([
          'Excellent work this quarter. Consistently delivers high-quality results.',
          'Good performance overall. Should focus on improving technical skills.',
          'Strong team player with excellent communication skills.',
          'Meets expectations. Has shown significant improvement in punctuality.',
          'Outstanding contributions to the team. Leadership skills are exceptional.',
        ]),
        goals: randomItem([
          'Complete AWS certification, lead 2 major features',
          'Improve code review quality, mentor junior developers',
          'Launch new marketing campaign, increase conversion by 20%',
          'Reduce customer churn by 15%, improve NPS score',
          'Complete MBA coursework, take on more strategic projects',
        ]),
        status: Math.random() > 0.1 ? 'Completed' : 'Scheduled',
        reviewDate: randomDate(subMonths(new Date(), 6), new Date()),
      });
    });
  });

  return reviews;
}

export function generatePayrollRecords(employees: Employee[]): PayrollRecord[] {
  const records: PayrollRecord[] = [];
  const today = new Date();

  for (let m = 0; m < 6; m++) {
    const date = subMonths(today, m);
    const month = format(date, 'MMMM');
    const year = date.getFullYear();

    employees.forEach(emp => {
      const base = emp.compensation.baseSalary / 12;
      const allowances = base * 0.15;
      const deductions = base * randomBetween(10, 25) / 100;
      const bonus = m === 0 ? base * emp.compensation.bonusPercent / 100 : 0;
      const netPay = base + allowances - deductions + bonus;

      records.push({
        id: `PAY-${emp.id}-${year}-${m}`,
        employeeId: emp.id,
        month,
        year,
        baseSalary: Math.round(base),
        allowances: Math.round(allowances),
        deductions: Math.round(deductions),
        bonus: Math.round(bonus),
        netPay: Math.round(netPay),
        status: m > 0 ? 'Paid' : randomItem(['Paid', 'Pending', 'Processing']),
        paidAt: m > 0 ? format(date, "yyyy-MM-dd'T'HH:mm:ss'Z'") : undefined,
      });
    });
  }

  return records;
}

export function generateAnnouncements(employees: Employee[]): Announcement[] {
  const priorities: ('High' | 'Medium' | 'Low')[] = ['High', 'Medium', 'Medium', 'Low', 'Low'];
  const authorIds = employees.slice(0, 5).map(e => e.id);

  return [
    {
      id: 'ANN-001',
      title: '🎉 EmpireHR v2.0 Launch — New Features Available',
      body: 'We are excited to announce the launch of EmpireHR v2.0! This major update includes a completely redesigned dashboard, real-time attendance tracking, enhanced performance management, and much more. Please log out and back in to experience the new interface.',
      priority: 'High',
      targetAudience: 'All',
      authorId: authorIds[0],
      isPinned: true,
      createdAt: subDays(new Date(), 1).toISOString(),
    },
    {
      id: 'ANN-002',
      title: 'Annual Performance Reviews — Q1 2026 Schedule',
      body: 'Performance reviews for Q1 2026 are scheduled to begin on April 15th. All managers should complete their team reviews by April 30th. Self-assessments must be submitted before the review meeting. Please reach out to HR for any questions.',
      priority: 'High',
      targetAudience: 'All',
      authorId: authorIds[1],
      isPinned: true,
      createdAt: subDays(new Date(), 3).toISOString(),
    },
    {
      id: 'ANN-003',
      title: 'Office Closed — Public Holiday on April 23rd',
      body: 'Please be informed that the office will remain closed on April 23rd, 2026 in observance of the public holiday. Any urgent queries should be directed to your direct manager. Have a great long weekend!',
      priority: 'Medium',
      targetAudience: 'All',
      authorId: authorIds[2],
      isPinned: false,
      createdAt: subDays(new Date(), 5).toISOString(),
    },
    {
      id: 'ANN-004',
      title: 'Engineering Team: Mandatory Security Training',
      body: 'All engineering team members are required to complete the cybersecurity awareness training by end of this month. The training link has been sent to your work emails. Completion is mandatory and will be tracked.',
      priority: 'High',
      targetAudience: 'Engineering',
      authorId: authorIds[0],
      isPinned: false,
      createdAt: subDays(new Date(), 7).toISOString(),
    },
    {
      id: 'ANN-005',
      title: 'Updated Leave Policy — Effective May 1st',
      body: 'The company has updated its leave policy effective May 1st, 2026. Key changes include: Annual leave increased from 18 to 21 days, new mental health days (3 days/year), and enhanced parental leave policy. Full document available on the HR portal.',
      priority: 'Medium',
      targetAudience: 'All',
      authorId: authorIds[1],
      isPinned: false,
      createdAt: subDays(new Date(), 10).toISOString(),
    },
    {
      id: 'ANN-006',
      title: 'New Employee Onboarding — Welcome to our new team members!',
      body: 'Please join us in welcoming the 5 new team members who joined us this month across Engineering, Sales, and Customer Success. A welcome lunch is planned for Friday at 1 PM in the main conference room.',
      priority: 'Low',
      targetAudience: 'All',
      authorId: authorIds[2],
      isPinned: false,
      createdAt: subDays(new Date(), 12).toISOString(),
    },
    {
      id: 'ANN-007',
      title: 'Payroll Processing — March 2026 Payslips Ready',
      body: 'March 2026 payslips have been processed and are now available in the Payroll section. Please review your payslip and contact Finance if you notice any discrepancies. Payments will be credited within 2 business days.',
      priority: 'Medium',
      targetAudience: 'All',
      authorId: authorIds[3],
      isPinned: false,
      createdAt: subDays(new Date(), 14).toISOString(),
    },
    {
      id: 'ANN-008',
      title: 'Team Building Event — April 28th',
      body: 'Save the date for our quarterly team building event on April 28th! This year we are doing an outdoor adventure day followed by a team dinner. RSVPs are required by April 20th. More details to follow.',
      priority: 'Low',
      targetAudience: 'All',
      authorId: authorIds[4],
      isPinned: false,
      createdAt: subDays(new Date(), 15).toISOString(),
    },
    {
      id: 'ANN-009',
      title: 'IT Maintenance — System Downtime on Saturday',
      body: 'Our IT team will be performing scheduled maintenance this Saturday from 11 PM to 3 AM. During this window, all company systems including email, HR portal, and internal tools will be unavailable. Please plan accordingly.',
      priority: 'Medium',
      targetAudience: 'All',
      authorId: authorIds[0],
      isPinned: false,
      createdAt: subDays(new Date(), 18).toISOString(),
    },
    {
      id: 'ANN-010',
      title: 'Finance Team: Budget Submission Deadline',
      body: 'Reminder to all department heads: Q2 2026 budget submissions are due by April 15th. Please use the updated budget template available on the Finance portal. Contact the Finance team for assistance with projections.',
      priority: 'High',
      targetAudience: 'Finance',
      authorId: authorIds[3],
      isPinned: false,
      createdAt: subDays(new Date(), 20).toISOString(),
    },
  ];
}

export function generateAllSeedData() {
  const employees = generateEmployees();
  const departments = generateDepartments(employees);
  const attendance = generateAttendance(employees.slice(0, 20)); // Generate for first 20 to save space
  const leaveRequests = generateLeaveRequests(employees);
  const leaveBalances = generateLeaveBalances(employees);
  const performanceReviews = generatePerformanceReviews(employees);
  const payrollRecords = generatePayrollRecords(employees);
  const announcements = generateAnnouncements(employees);

  return {
    employees,
    departments,
    attendance,
    leaveRequests,
    leaveBalances,
    performanceReviews,
    payrollRecords,
    announcements,
  };
}
