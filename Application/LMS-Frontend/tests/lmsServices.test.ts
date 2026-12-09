import assert from 'node:assert/strict';
import type { InternalAxiosRequestConfig } from 'axios';
import { axiosClient } from '../src/api/axiosClient';
import { customerService } from '../src/services/customerService';
import { emiService } from '../src/services/emiService';
import { loanService } from '../src/services/loanService';
import { queryService } from '../src/services/queryService';
import { tokenStorage } from '../src/utils/tokenStorage';

const memoryStore = new Map<string, string>();
Object.defineProperty(globalThis, 'window', {
  value: {
    localStorage: {
      getItem: (key: string) => memoryStore.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memoryStore.set(key, value);
      },
      removeItem: (key: string) => {
        memoryStore.delete(key);
      },
    },
  },
  configurable: true,
});

interface RecordedRequest {
  method?: string;
  url?: string;
  params?: Record<string, unknown>;
  data?: unknown;
  authorization?: unknown;
}

async function runLmsServiceTests() {
  const originalAdapter = axiosClient.defaults.adapter;
  const recorded: RecordedRequest[] = [];

  try {
    tokenStorage.setTokens({
      activeToken: 'active-jwt-token',
      refreshToken: 'refresh-jwt-token',
    });

    axiosClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const headers = config.headers as Record<string, unknown> | undefined;
      recorded.push({
        method: config.method?.toUpperCase(),
        url: config.url,
        params: config.params as Record<string, unknown> | undefined,
        data: config.data ? JSON.parse(config.data as string) : undefined,
        authorization: headers?.Authorization ?? headers?.authorization,
      });

      const url = config.url ?? '';

      if (url === '/action/customerDetails/addAllInfo') {
        return { data: { id: 1, customerId: 'CUS101' }, status: 200, statusText: 'OK', headers: {}, config };
      }
      if (url === '/action/loan/applyLoan') {
        return { data: { id: 10, loanStatus: 'PENDING' }, status: 200, statusText: 'OK', headers: {}, config };
      }
      if (url === '/action/loan/cancelApplication') {
        return { data: 'Application Cancel Successfully', status: 200, statusText: 'OK', headers: {}, config };
      }
      if (url === '/action/loan/manageStatus') {
        return { data: 'Your Loan Application APPROVED', status: 200, statusText: 'OK', headers: {}, config };
      }
      if (url === '/action/demo/demoEMI') {
        return { data: { id: 5, loanID: 10 }, status: 200, statusText: 'OK', headers: {}, config };
      }

      // QueryService & EmiPaymentController wrap payload in Response<T>
      return {
        data: {
          message: 'OK',
          localDateTime: '2026-12-09T18:20:00',
          data: { mockOk: true, url },
          statusCode: 200,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    // 1. Customer Service checks
    await customerService.addAllInfo({
      customerId: 'CUS101',
      firstName: 'Alice',
      lastName: 'Smith',
      dateOfBirth: '1995-05-10',
      gender: 'Female',
      email: 'alice@example.com',
      phoneNumber: '9876543210',
      status: 'ACTIVE',
      address: {
        addressLine1: '123 Main St',
        addressLine2: 'Apt 4',
        city: 'Bengaluru',
        state: 'KA',
        pincode: '560001',
        country: 'India',
      },
      kycDetails: {
        aadhaarNumber: '123412341234',
        panNumber: 'ABCDE1234F',
        kycStatus: 'PENDING',
      },
    });
    await customerService.getCustomerByID(1);
    await customerService.getAllCustomer();
    await customerService.getCustomerByUserName('alice');
    await customerService.getCustomerDetailsByID(2);
    await customerService.getCustomerDetailsByCusID('CUS101');
    await customerService.getCustomerDetailsByCustomerTableID(3);

    // 2. Loan Service checks
    await loanService.applyLoan({
      loanType: 'Personal Loan',
      loanAmount: 100000,
      tenureMonths: 12,
      employmentType: 'Salaried',
      monthlyIncome: 50000,
    });
    await loanService.cancelApplication(10);
    await loanService.manageStatus(10, 'APPROVED');

    // 3. Query Service checks
    await queryService.getLoanByID(10);
    await queryService.getLoanByLoanStatus('PENDING');
    await queryService.getUniversal(10);

    // 4. EMI Service checks
    await emiService.makeEmiPayment({ loanID: 10, paidAmount: 8800 });
    await emiService.getEmiByID(5);
    await emiService.getEmiByLoanID(10);
    await emiService.getAllEmiPayment();
    await emiService.getEmiPaymentByID(7);
    await emiService.getEmiPaymentByLoanID(10);
    await emiService.getLastEmiPayment();
    await emiService.getLastEmiPaymentByLoanID(10);
    await emiService.getDemoEmi(10);

    assert.equal(recorded.length, 22);

    // Verify every single endpoint received Bearer token
    for (const req of recorded) {
      assert.equal(req.authorization, 'Bearer active-jwt-token', `Missing Bearer on ${req.url}`);
    }

    // Verify critical method & param contracts against Java controllers
    assert.deepEqual(recorded[0].method, 'POST');
    assert.equal(recorded[0].url, '/action/customerDetails/addAllInfo');

    assert.equal(recorded[3].url, '/query/queryCustomer/getCustomerByUserName');
    assert.deepEqual(recorded[3].params, { UserName: 'alice' });

    assert.equal(recorded[5].url, '/query/queryCustomerDetails/getCustomerDetailsByCusID');
    assert.deepEqual(recorded[5].params, { customerId: 'CUS101' });

    assert.equal(recorded[8].method, 'PUT');
    assert.equal(recorded[8].url, '/action/loan/cancelApplication');
    assert.deepEqual(recorded[8].params, { id: 10 });

    assert.equal(recorded[9].method, 'PUT');
    assert.equal(recorded[9].url, '/action/loan/manageStatus');
    assert.deepEqual(recorded[9].params, { id: 10, status: 'APPROVED' });

    assert.equal(recorded[12].url, '/query/queryUniversal/getUniversal');
    assert.deepEqual(recorded[12].params, { loanID: 10 });

    assert.equal(recorded[13].method, 'POST');
    assert.equal(recorded[13].url, '/action/emiPayment/makeEmiPayment');
    assert.deepEqual(recorded[13].data, { loanID: 10, paidAmount: 8800 });

    assert.equal(recorded[15].url, '/query/queryEmi/getEmiByLoanID');
    assert.deepEqual(recorded[15].params, { loanID: 10 });

    assert.equal(recorded[21].url, '/action/demo/demoEMI');
    assert.deepEqual(recorded[21].params, { loanID: 10 });

    console.log('ALL LMS SERVICE CONTRACT CHECKS PASSED (22/22 endpoints verified)');
  } finally {
    axiosClient.defaults.adapter = originalAdapter;
  }
}

runLmsServiceTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
