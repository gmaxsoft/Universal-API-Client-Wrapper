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
        // 1. Połącz domyślne nagłówki z nagłówkami z konfiguracji
        let finalConfig: RequestConfig = {
            ...config,
            headers: {
                ...this.options.headers,
                ...config.headers,
            },
        };

        // 2. Wykonaj Request Interceptors (potok transformacji konfiguracji)
        if (this.options.interceptors?.request) {
            for (const interceptor of this.options.interceptors.request) {
                finalConfig = await interceptor(finalConfig);
            }
        }

        // 3. Obsługa Timeoutu (AbortController)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), finalConfig.timeout ?? 10000);
        finalConfig.signal = controller.signal;

        const url = this.buildUrl(endpoint, finalConfig.params);

        try {
            let response = await fetch(url, finalConfig);
            clearTimeout(timeoutId);

            // 4. Wykonaj Response Interceptors
            if (this.options.interceptors?.response) {
                for (const interceptor of this.options.interceptors.response) {
                    response = await interceptor(response);
                }
            }

            if (!response.ok) {
                // Tutaj można dodać specyficzną logikę dla błędów HTTP (np. 401, 404)
                return fail(new Error(`Request failed with status ${response.status}`));
            }

            const data = (await response.json()) as T;
            return ok(data);

        } catch (error) {
            clearTimeout(timeoutId);

            if (error instanceof Error && error.name === 'AbortError') {
                return fail(new Error('Request timeout exceeded') as any);
            }

            return fail(error instanceof Error ? error : new Error('Unknown error'));
        }
    }
}