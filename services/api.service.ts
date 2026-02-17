import { Page, APIResponse } from "@playwright/test";
import { envConfig } from "../config/env.config";

/**
 * API Service — base class for API interactions during tests.
 * Used for backend validation, test data setup/teardown.
 */
export class ApiService {
  constructor(private baseUrl: string = envConfig.BASE_URL) {}

  /** Make a GET request */
  async get(
    page: Page,
    endpoint: string,
    headers: Record<string, string> = {},
  ): Promise<APIResponse> {
    const context = page.context();
    const request = context.request;
    return request.get(`${this.baseUrl}${endpoint}`, {
      headers: { Accept: "application/json", ...headers },
    });
  }

  /** Make a POST request */
  async post(
    page: Page,
    endpoint: string,
    data: unknown,
    headers: Record<string, string> = {},
  ): Promise<APIResponse> {
    const context = page.context();
    const request = context.request;
    return request.post(`${this.baseUrl}${endpoint}`, {
      data,
      headers: { "Content-Type": "application/json", ...headers },
    });
  }

  /** Make a PUT request */
  async put(
    page: Page,
    endpoint: string,
    data: unknown,
    headers: Record<string, string> = {},
  ): Promise<APIResponse> {
    const context = page.context();
    const request = context.request;
    return request.put(`${this.baseUrl}${endpoint}`, {
      data,
      headers: { "Content-Type": "application/json", ...headers },
    });
  }

  /** Make a DELETE request */
  async delete(
    page: Page,
    endpoint: string,
    headers: Record<string, string> = {},
  ): Promise<APIResponse> {
    const context = page.context();
    const request = context.request;
    return request.delete(`${this.baseUrl}${endpoint}`, {
      headers: { Accept: "application/json", ...headers },
    });
  }
}

export const apiService = new ApiService();
