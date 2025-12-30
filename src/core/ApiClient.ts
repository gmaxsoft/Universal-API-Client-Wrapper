import { z } from 'zod';
import { Result, ok, fail } from '../types/result';
import { ApiClientOptions, RequestConfig } from './types';

export class ApiClient {
  private readonly baseUrl: string;
  private readonly options: ApiClientOptions;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, ''); // Usuwamy końcowy slash jeśli jest
    this.options = options;
  }

  /**
   * Publiczna metoda GET
   */
  public async get<T>(endpoint: string, config?: Omit<RequestConfig<T>, 'method'>): Promise<Result<T>> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  /**
   * Publiczna metoda POST
   */
  public async post<T>(endpoint: string, body: any, config?: Omit<RequestConfig<T>, 'method' | 'body'>): Promise<Result<T>> {
    return this.request<T>(endpoint, { 
      ...config, 
      method: 'POST', 
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', ...config?.headers }
    });
  }

  /**
   * PRYWATNY SILNIK KLIENTA
   */
  private async request<T>(endpoint: string, config: RequestConfig<T>): Promise<Result<T>> {
    // 1. Przygotowanie konfiguracji i Interceptory Request
    let finalConfig: RequestConfig = {
      ...config,
      headers: { ...this.options.headers, ...config.headers },
    };

    if (this.options.interceptors?.request) {
      for (const interceptor of this.options.interceptors.request) {
        finalConfig = await interceptor(finalConfig);
      }
    }

    // 2. Obsługa Timeoutu
    const controller = new AbortController();
    const timeout = finalConfig.timeout ?? 10000;
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    finalConfig.signal = controller.signal;

    // 3. Budowanie URL
    const url = this.buildUrl(endpoint, finalConfig.params);

    try {
      let response = await fetch(url, finalConfig);
      clearTimeout(timeoutId);

      // 4. Interceptory Response
      if (this.options.interceptors?.response) {
        for (const interceptor of this.options.interceptors.response) {
          response = await interceptor(response);
        }
      }

      // 5. Obsługa błędów HTTP
      if (!response.ok) {
        return fail(new Error(`HTTP Error: ${response.status} ${response.statusText}`));
      }

      const rawData = await response.json();

      // 6. Walidacja Runtime (Zod)
      if (config.schema) {
        const validation = config.schema.safeParse(rawData);
        if (!validation.success) {
          // Tutaj zwracamy błąd sformatowany przez Zod
          return fail(new Error(`Validation Failed: ${validation.error.message}`));
        }
        return ok(validation.data);
      }

      return ok(rawData as T);

    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') return fail(new Error(`Request timeout after ${timeout}ms`));
        return fail(error);
      }
      
      return fail(new Error('An unknown error occurred'));
    }
  }

  /**
   * Helper do budowania URL z Query Params
   */
  private buildUrl(endpoint: string, params?: Record<string, string | number>): string {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = new URL(`${this.baseUrl}${cleanEndpoint}`);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value.toString());
      });
    }
    
    return url.toString();
  }
}