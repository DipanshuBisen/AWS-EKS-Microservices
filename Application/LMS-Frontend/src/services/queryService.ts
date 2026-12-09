import { getApiData } from '../api/queryHelper';
import type { LoanStatus, LoanSummary, UniversalDetails } from '../types/lms';

const QUERY_LOAN_BASE = '/query/queryLoan';
const QUERY_UNIVERSAL_BASE = '/query/queryUniversal';

export const queryService = {
  /**
   * GET /query/queryLoan/getLoanByID?id= -> LMS-QueryService /queryLoan/getLoanByID
   * Roles: admin, user, manager
   */
  getLoanByID(id: number): Promise<LoanSummary> {
    return getApiData<LoanSummary>(`${QUERY_LOAN_BASE}/getLoanByID`, { id });
  },

  /**
   * GET /query/queryLoan/getLoanByLoanStatus?status= -> LMS-QueryService /queryLoan/getLoanByLoanStatus
   * Roles: manager, admin
   */
  getLoanByLoanStatus(status: LoanStatus | string): Promise<LoanSummary> {
    return getApiData<LoanSummary>(`${QUERY_LOAN_BASE}/getLoanByLoanStatus`, { status });
  },

  /**
   * GET /query/queryUniversal/getUniversal?loanID= -> LMS-QueryService /queryUniversal/getUniversal
   * Public (permitAll in LMS-QueryService)
   */
  getUniversal(loanID: number): Promise<UniversalDetails> {
    return getApiData<UniversalDetails>(`${QUERY_UNIVERSAL_BASE}/getUniversal`, { loanID });
  },
};
