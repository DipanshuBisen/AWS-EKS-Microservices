import { axiosClient } from './axiosClient';
import type { ApiResponse } from '../types/lms';

export async function getApiData<T>(
  url: string,
  params?: Record<string, string | number>,
): Promise<T> {
  const response = await axiosClient.get<ApiResponse<T>>(url, { params });
  return response.data.data;
}
