import { axiosClient } from '../api/axiosClient';
import { getApiData } from '../api/queryHelper';
import type {
  CustomerAccount,
  CustomerDetails,
  CustomerDetailsPayload,
} from '../types/lms';

const ACTION_CUSTOMER_BASE = '/action/customerDetails';
const QUERY_CUSTOMER_BASE = '/query/queryCustomer';
const QUERY_CUSTOMER_DETAILS_BASE = '/query/queryCustomerDetails';

export const customerService = {
  /**
   * POST /action/customerDetails/addAllInfo -> LMS-ActionService /customerDetails/addAllInfo
   * Roles: user, manager
   */
  async addAllInfo(payload: CustomerDetailsPayload): Promise<CustomerDetails> {
    const response = await axiosClient.post<CustomerDetails>(
      `${ACTION_CUSTOMER_BASE}/addAllInfo`,
      payload,
    );
    return response.data;
  },

  /**
   * GET /query/queryCustomer/getCustomerByID?id= -> LMS-QueryService /queryCustomer/getCustomerByID
   * Roles: admin
   */
  getCustomerByID(id: number): Promise<CustomerAccount> {
    return getApiData<CustomerAccount>(`${QUERY_CUSTOMER_BASE}/getCustomerByID`, { id });
  },

  /**
   * GET /query/queryCustomer/getAllCustomer -> LMS-QueryService /queryCustomer/getAllCustomer
   * Roles: admin
   */
  getAllCustomer(): Promise<CustomerAccount[]> {
    return getApiData<CustomerAccount[]>(`${QUERY_CUSTOMER_BASE}/getAllCustomer`);
  },

  /**
   * GET /query/queryCustomer/getCustomerByUserName?UserName= -> LMS-QueryService /queryCustomer/getCustomerByUserName
   * Note: Backend @RequestParam name is exact `UserName`.
   * Roles: admin
   */
  getCustomerByUserName(userName: string): Promise<CustomerAccount> {
    return getApiData<CustomerAccount>(`${QUERY_CUSTOMER_BASE}/getCustomerByUserName`, {
      UserName: userName,
    });
  },

  /**
   * GET /query/queryCustomerDetails/getCustomerDetailsByID?id=
   * Roles: admin, manager
   */
  getCustomerDetailsByID(id: number): Promise<CustomerDetails> {
    return getApiData<CustomerDetails>(`${QUERY_CUSTOMER_DETAILS_BASE}/getCustomerDetailsByID`, {
      id,
    });
  },

  /**
   * GET /query/queryCustomerDetails/getCustomerDetailsByCusID?customerId=
   * Roles: admin, user, manager
   */
  getCustomerDetailsByCusID(customerId: string): Promise<CustomerDetails> {
    return getApiData<CustomerDetails>(`${QUERY_CUSTOMER_DETAILS_BASE}/getCustomerDetailsByCusID`, {
      customerId,
    });
  },

  /**
   * GET /query/queryCustomerDetails/getCustomerDetailsByCustomerTableID?id=
   * Roles: admin, manager, user
   */
  getCustomerDetailsByCustomerTableID(id: number): Promise<CustomerDetails> {
    return getApiData<CustomerDetails>(
      `${QUERY_CUSTOMER_DETAILS_BASE}/getCustomerDetailsByCustomerTableID`,
      { id },
    );
  },
};
