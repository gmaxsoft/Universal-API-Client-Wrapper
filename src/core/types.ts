// src/core/types.ts
import { z } from 'zod';

export interface RetryConfig {
  attempts: number;        // Ile razy ponowić (np. 3)
  delay: number;           // Podstawowe opóźnienie w ms (np. 1000ms)
  // Opcjonalnie: funkcja decydująca czy ponawiać dany błąd
  shouldRetry?: (error: any) => boolean; 
}

/**
 * Rozszerzamy standardowy RequestInit o nasze specyficzne pola.
 */
export interface RequestConfig<T = any> extends RequestInit {
  params?: Record<string, string | number>;
  timeout?: number;
  schema?: z.ZodSchema<T>;
  retry?: RetryConfig; // Dodajemy retry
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