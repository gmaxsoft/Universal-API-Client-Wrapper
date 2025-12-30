// src/core/ApiClient.ts
import { ApiClientOptions, RequestConfig } from './types';
import { Result, ok, fail } from '../types/result';

export class ApiClient {
  private readonly baseUrl: string;
  private readonly options: ApiClientOptions;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl;
    this.options = options;
  }

  /**
   * Główna metoda GET. 
   * T reprezentuje oczekiwany kształt danych z API.
   */
  public async get<T>(endpoint: string, config?: RequestConfig): Promise<Result<T>> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  /**
   * Prywatna, generyczna metoda bazowa dla wszystkich zapytań.
   */
  private async request<T>(endpoint: string, config: RequestConfig): Promise<Result<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      // Tu w przyszłości dodamy logikę Interceptorów i Timeout
      const response = await fetch(url, config);

      if (!response.ok) {
        return fail(new Error(`HTTP Error: ${response.status}`));
      }

      const data = (await response.json()) as T; // Rzutowanie generyczne
      return ok(data);
    } catch (error) {
      return fail(error instanceof Error ? error : new Error('Unknown error'));
    }
  }
}