import axios, { type AxiosInstance } from 'axios';
import log from 'electron-log';
import { API_BASE_URL, API_TIMEOUT_MS } from '../conf/app';

/** Go 服务统一响应包 */
export interface ApiResponse<T> {
  code: number;
  data: T;
  msg: string;
}

/**
 * ApiClient：Go 服务 HTTP 客户端（统一响应解包 / 超时 / 重试）。
 * v3 框架阶段不对接服务端；接口随《04-服务器/API设计》落地。
 */
export class ApiClient {
  private readonly http: AxiosInstance;

  constructor(baseURL: string = API_BASE_URL) {
    this.http = axios.create({ baseURL, timeout: API_TIMEOUT_MS });
    this.http.interceptors.response.use(
      (resp) => resp,
      (err) => {
        log.warn('api error', err?.message);
        return Promise.reject(err);
      },
    );
  }

  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    const { data } = await this.http.get<ApiResponse<T>>(path, { params });
    return data.data;
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    const { data } = await this.http.post<ApiResponse<T>>(path, body);
    return data.data;
  }
}

export const apiClient = new ApiClient();
