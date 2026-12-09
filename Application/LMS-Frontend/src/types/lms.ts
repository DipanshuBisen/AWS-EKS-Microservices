import type { RoleName } from './auth';

/** Mirrors LMS-QueryService / LMS-ActionService Response<T> */
export interface ApiResponse<T> {
  message: string;
  localDateTime: string;
  data: T;
  statusCode: number;
}

/** Mirrors LMS-ActionService enums.Status */
export type LoanStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CLOSED' | 'CANCELED';

/** Mirrors LMS-ActionService enums.EmiStatus + EMI entity comment */
export type EmiStatus = 'PENDING' | 'PAID' | 'LATE';

export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
export type KycStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface RoleEntity {
  id: number;
  roleName: RoleName | string;
}

/** Mirrors LMS-QueryService Customer entity */
export interface CustomerAccount {
  id: number;
  username: string;
  password?: string;
  roles: RoleEntity[];
}

/** Mirrors CustomerAddress entity */
export interface CustomerAddress {
  id?: number;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

/** Mirrors CustomerKyc entity */
export interface CustomerKyc {
  id?: number;
  aadhaarNumber: string;
  panNumber: string;
  kycStatus: KycStatus | string;
}

/** Mirrors CustomerDetails entity (request & response for /customerDetails/addAllInfo & /queryCustomerDetails/*) */
export interface CustomerDetailsPayload {
  customerId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // YYYY-MM-DD (LocalDate)
  gender: string;
  email: string;
  phoneNumber: string;
  status: CustomerStatus | string;
  address: CustomerAddress;
  kycDetails: CustomerKyc;
}

export interface CustomerDetails extends CustomerDetailsPayload {
  id: number;
  createdAt?: string;
  updatedAt?: string;
  customer?: CustomerAccount;
}

/** Mirrors LMS-ActionService LoanDTO */
export interface LoanApplyRequest {
  loanType: string;
  loanAmount: number;
  tenureMonths: number;
  employmentType: string;
  monthlyIncome: number;
}

/** Mirrors LMS-ActionService Loan entity */
export interface LoanEntity {
  id: number;
  loanType: string;
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;
  applicationDate: string;
  approvalDate: string | null;
  loanStatus: LoanStatus | string;
  emiAmount: number | null;
  totalPayableAmount: number | null;
  remainingBalance: number | null;
  employmentType: string;
  monthlyIncome: number;
  customerDetails?: CustomerDetails;
}

/** Mirrors LMS-QueryService LoanDTOForResponse */
export interface LoanSummary {
  id: number;
  loanType: string;
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;
  applicationDate: string;
  approvalDate: string | null;
  loanStatus: LoanStatus | string;
  emiAmount: number | null;
  totalPayableAmount: number | null;
  remainingBalance: number | null;
  employmentType: string;
  monthlyIncome: number;
  customerDetailsID: string;
}

/** Mirrors EMI entity */
export interface EmiDetails {
  id: number;
  loanID: number;
  loanAmount: number;
  interestRate: number;
  monthNumber: number;
  emiAmount: number;
  totalInterest: number;
  totalPayableAmount: number;
  dueDate: string;
  status: EmiStatus | string;
  createdAt?: string;
  updatedAt?: string;
}

/** Mirrors LMS-ActionService EmiPaymentDTO */
export interface EmiPaymentRequest {
  loanID: number;
  paidAmount: number;
}

/** Mirrors EmiPayment entity */
export interface EmiPayment {
  id: number;
  loanID: number;
  paidAmount: number;
  paymentDate: string;
  status: EmiStatus | string;
  remainingLoanAmount: number;
  remainingMonthNumber: number;
  remainingTotalPayableAmount: number;
  dueDate: string;
  createdAt?: string;
}

/** Mirrors LMS-QueryService UniversalDTO */
export interface UniversalDetails {
  customerId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  phoneNumber: string;
  status: string;

  loanId: number;
  loanType: string;
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;
  applicationDate: string;
  approvalDate: string | null;
  loanStatus: string;
  emiAmount: number | null;
  totalPayableAmount: number | null;
  remainingBalance: number | null;
  employmentType: string;
  monthlyIncome: number;

  emiId: number | null;
  loanID: number | null;
  monthNumber: number | null;
  totalInterest: number | null;
  emiStatus: string | null;

  emiPaymentId: number | null;
  paidAmount: number | null;
  paymentDate: string | null;
  emiPaymentStatus: string | null;
  remainingLoanAmount: number | null;
  remainingMonthNumber: number | null;
  remainingTotalPayableAmount: number | null;
  dueDate: string | null;
  createdAt: string | null;
}
