import { axiosClient } from '../api/axiosClient';
import type { LoanApplyRequest, LoanEntity, LoanStatus } from '../types/lms';

const ACTION_LOAN_BASE = '/action/loan';

export const loanService = {
  /**
   * POST /action/loan/applyLoan -> LMS-ActionService /loan/applyLoan
   * Body (LoanDTO): { loanType, loanAmount, tenureMonths, employmentType, monthlyIncome }
   * Roles: user
   */
  async applyLoan(payload: LoanApplyRequest): Promise<LoanEntity> {
    const response = await axiosClient.post<LoanEntity>(`${ACTION_LOAN_BASE}/applyLoan`, payload);
    return response.data;
  },

  /**
   * PUT /action/loan/cancelApplication?id= -> LMS-ActionService /loan/cancelApplication
   * Roles: user
   */
  async cancelApplication(id: number): Promise<string> {
    const response = await axiosClient.put<string>(`${ACTION_LOAN_BASE}/cancelApplication`, null, {
      params: { id },
    });
    return response.data;
  },

  /**
   * PUT /action/loan/manageStatus?id=&status= -> LMS-ActionService /loan/manageStatus
   * Allowed status values: APPROVED, REJECTED, CLOSED, CANCELED
   * Roles: manager, admin
   */
  async manageStatus(id: number, status: LoanStatus | string): Promise<string> {
    const response = await axiosClient.put<string>(`${ACTION_LOAN_BASE}/manageStatus`, null, {
      params: { id, status },
    });
    return response.data;
  },
};
