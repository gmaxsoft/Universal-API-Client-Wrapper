// src/core/types.ts
import { z } from 'zod';

/**
 * Rozszerzamy standardowy RequestInit o nasze specyficzne pola.
 */
export interface RequestConfig<T = any> extends RequestInit {
  params?: Record<string, string | number>;
  timeout?: number;
  schema?: z.ZodSchema<T>;
}

/**
 * Interceptor to funkcja generyczna, która transformuje dane.
 * Może być użyta do dodawania tokenów (Request) lub logowania (Response).
 */
export type Interceptor<T> = (data: T) => T | Promise<T>;

export interface ApiClientOptions {
  baseUrl: string;
  headers?: Record<string, string>;
  interceptors?: {
    request?: Interceptor<RequestConfig>[];
    response?: Interceptor<Response>[];
  };
}