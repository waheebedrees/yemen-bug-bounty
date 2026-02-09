/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import { api } from '@/lib/api';

export const useApi = () => {
  const get = useCallback(async <T>(url: string) => {
    return api.get<T>(url);
  }, []);

  const post = useCallback(async <T>(url: string, data: any) => {
    return api.post<T>(url, data);
  }, []);

  const put = useCallback(async <T>(url: string, data: any) => {
    return api.put<T>(url, data);
  }, []);

  const del = useCallback(async <T>(url: string) => {
    return api.delete<T>(url);
  }, []);

  return { get, post, put, del };
};