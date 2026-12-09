import { axiosClient } from '../api/axiosClient';
import { getApiData } from '../api/queryHelper';
import type { ApiResponse, EmiDetails, EmiPayment, EmiPaymentRequest } from '../types/lms';

const ACTION_EMI_PAYMENT_BASE = '/action/emiPayment';
const ACTION_DEMO_EMI_BASE = '/action/demo';
const QUERY_EMI_BASE = '/query/queryEmi';
const QUERY_EMI_PAYMENT_BASE = '/query/queryEmiPayment';

export const emiService = {
  /**
   * POST /action/emiPayment/makeEmiPayment -> LMS-ActionService /emiPayment/makeEmiPayment
   * Body (EmiPaymentDTO): { loanID, paidAmount }
   * Roles: user
   */
  async makeEmiPayment(payload: EmiPaymentRequest): Promise<EmiPayment> {
    const response = await axiosClient.post<ApiResponse<EmiPayment>>(
      `${ACTION_EMI_PAYMENT_BASE}/makeEmiPayment`,
      payload,
    );
    return response.data.data;
  },

  /**
   * GET /query/queryEmi/getEmiByID?id=
   * Roles: manager, admin
   */
  getEmiByID(id: number): Promise<EmiDetails> {
    return getApiData<EmiDetails>(`${QUERY_EMI_BASE}/getEmiByID`, { id });
  },

  /**
   * GET /query/queryEmi/getEmiByLoanID?loanID=
   * Roles: user, manager, admin
   */
  getEmiByLoanID(loanID: number): Promise<EmiDetails> {
    return getApiData<EmiDetails>(`${QUERY_EMI_BASE}/getEmiByLoanID`, { loanID });
  },

  /**
   * GET /query/queryEmiPayment/getAllEmiPayment
   * Roles: manager, admin
   */
  getAllEmiPayment(): Promise<EmiPayment[]> {
    return getApiData<EmiPayment[]>(`${QUERY_EMI_PAYMENT_BASE}/getAllEmiPayment`);
  },

  /**
   * GET /query/queryEmiPayment/getEmiPaymentByID?id=
   * Roles: manager, admin
   */
  getEmiPaymentByID(id: number): Promise<EmiPayment> {
    return getApiData<EmiPayment>(`${QUERY_EMI_PAYMENT_BASE}/getEmiPaymentByID`, { id });
  },

  /**
   * GET /query/queryEmiPayment/getEmiPaymentByLoanID?loanID=
   * Roles: user, manager, admin
   */
  getEmiPaymentByLoanID(loanID: number): Promise<EmiPayment[]> {
    return getApiData<EmiPayment[]>(`${QUERY_EMI_PAYMENT_BASE}/getEmiPaymentByLoanID`, { loanID });
  },

  /**
   * GET /query/queryEmiPayment/getLastEmiPayment
   * Roles: manager, admin
   */
  getLastEmiPayment(): Promise<EmiPayment> {
    return getApiData<EmiPayment>(`${QUERY_EMI_PAYMENT_BASE}/getLastEmiPayment`);
  },

  /**
   * GET /query/queryEmiPayment/getLastEmiPaymentByLoanID?loanID=
   * Roles: user, manager, admin
   */
  getLastEmiPaymentByLoanID(loanID: number): Promise<EmiPayment> {
    return getApiData<EmiPayment>(`${QUERY_EMI_PAYMENT_BASE}/getLastEmiPaymentByLoanID`, {
      loanID,
    });
  },

  /**
   * GET /action/demo/demoEMI?loanID=
   * Roles: user, manager, admin
   */
  async getDemoEmi(loanID: number): Promise<EmiDetails> {
    const response = await axiosClient.get<EmiDetails>(`${ACTION_DEMO_EMI_BASE}/demoEMI`, {
      params: { loanID },
    });
    return response.data;
  },
};
