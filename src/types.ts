export interface AdminCredentials {
  mobile: string;
  userId: string;
  password?: string;
  otp?: string;
  otpVerified: boolean;
  registered: boolean;
}

export interface Client {
  id: string;
  name: string;
  mobile: string;
  email: string;
  pan: string;
  city: string;
  loanType: string;
  photoData?: string;
  referredByType?: "staff" | "dsa";
  referredById?: string;
  referredByName?: string;
  referralDate?: string;
  branchId?: string;
  registeredBy?: string;
}

export interface Loan {
  id: string;
  client: string;
  type: string;
  bank: string;
  amount: string;
  focusEmpId: string;
  tenure: string;
  rate: string;
  monthly: string;
  status: "Under Process" | "Approved" | "Rejected" | "Disbursed" | "Closed" | "Query Raised";
  queryNote?: string;
  queryRaisedBy?: string;
  queryRaisedDate?: string;
  sanctionFile: string;
  sanctionFileData: string;
  sanctionLetterApproval: "Pending" | "Approved" | "Rejected";
  uploadedDocName: string;
  uploadedDocData: string;
  docApproval: "Pending" | "Approved" | "Rejected";
  processingScreenshot: string;
  processingScreenshotApproval: "Pending" | "Approved" | "Rejected";
  step: "wait" | "approved" | "rejected";
  date: string;
  processingChargePaid?: boolean;
  loanReceiptName?: string;
  loanReceiptData?: string;
  receiptApproved?: "Pending" | "Approved" | "Rejected";
  disbursedLoanReceiptName?: string;
  disbursedLoanReceiptData?: string;
  processingPaymentReceiptName?: string;
  processingPaymentReceiptData?: string;
  processingPaymentReceiptApproved?: "Pending" | "Approved" | "Rejected";
  dsaCommissionAmount?: string;
  referredByType?: "staff" | "dsa";
  referredById?: string;
  referredByName?: string;
  fatherName?: string;
  motherName?: string;
  email?: string;
  currentAddress?: string;
  officeAddress?: string;
  customerPhotoData?: string;
  businessProofName?: string;
  businessProofData?: string;
  branchId?: string;
  procFee?: string;
}

export interface Employee {
  id: string;
  name: string;
  mobile: string;
  role: string;
  department: string;
  userId: string;
  password?: string;
  color?: "blue" | "black" | "purple" | "orange";
  salary: string;
  target: string;
  salesAchieved: string;
  blocked: boolean;
  kycStatus?: "Pending" | "Submitted / Under Review" | "Approved" | "Rejected";
  documents?: {
    aadhaar?: string;
    pan?: string;
    education?: string;
    passbook?: string;
  };
  permissions?: string[];
}

export interface DSA {
  dsaId: string;
  name: string;
  mobile: string;
  email: string;
  userId: string;
  password?: string;
  kycStatus: "Pending" | "Submitted / Under Review" | "Approved" | "Rejected";
  commissionRate: string;
  contactPerson?: string;
  city?: string;
  documents?: {
    aadhar?: string;
    pan?: string;
    passbook?: string;
    education?: string;
  };
  subDsas?: string[];
  blocked?: boolean;
  status?: "Active" | "Blocked" | "Pending" | "Submitted / Under Review" | "Approved" | "Rejected";
}

export interface Branch {
  id: string;
  name: string;
  head: string;
  userId: string;
  password?: string;
  kycStatus?: "Pending" | "Submitted / Under Review" | "Approved" | "Rejected";
  mobile?: string;
  email?: string;
  address?: string;
  createdAt?: string;
  documents?: {
    aadhaar?: string;
    pan?: string;
    passbook?: string;
  };
}

export interface AttendanceRecord {
  date: string;
  empId: string;
  name: string;
  inTime: string;
  outTime: string;
  hours: string;
  status: "Present" | "Absent" | "Half Day";
}

export interface LeaveRequest {
  id: string;
  name: string;
  role: string;
  days: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
}

export interface BankDocumentItem {
  id: string;
  bankName: string;
  category: string;
  title: string;
  fileName: string;
  fileData: string;
  uploadedBy: string;
  date: string;
  notes?: string;
}

export interface ServiceRequestItem {
  id: string;
  type: "DSA Registration" | "Branch Registration" | "Loan Service" | "Support Request" | "Document Assistance" | "Commission Payout Request";
  requesterType: "dsa" | "branch" | "staff" | "system";
  requesterId: string;
  requesterName: string;
  mobile: string;
  email?: string;
  city?: string;
  title: string;
  description: string;
  status: "Pending" | "In Progress" | "Completed" | "Rejected";
  createdAt: string;
  updatedAt?: string;
  adminNotes?: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  details?: string;
  changesCount?: number;
  collectionsModified?: string[];
}

export interface DbState {
  admin: AdminCredentials;
  clients: Client[];
  loans: Loan[];
  employees: Employee[];
  dsas: DSA[];
  branches: Branch[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  notifications: NotificationItem[];
  permissions: Record<string, string[]>;
  bankDocuments?: BankDocumentItem[];
  serviceRequests?: ServiceRequestItem[];
  auditLogs?: AuditLogItem[];
}
