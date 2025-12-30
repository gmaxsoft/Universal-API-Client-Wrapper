import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { ApiClient } from '../core/ApiClient';
import { z } from 'zod';

const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('ApiClient', () => {
  const client = new ApiClient({ baseUrl: 'https://api.example.com' });

  describe('Successful responses', () => {
    it('should handle GET request with JSON response', async () => {
      const mockData = { id: 1, name: 'Test User' };

      server.use(
        http.get('https://api.example.com/users/1', () => {
          return HttpResponse.json(mockData);
        })
      );

      const result = await client.get('/users/1');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockData);
      }
    });

    it('should handle POST request with body and response', async () => {
      const mockData = { id: 2, name: 'New User' };
      const body = { name: 'New User' };

      server.use(
        http.post('https://api.example.com/users', () => {
          return HttpResponse.json(mockData);
        })
      );

      const result = await client.post('/users', body);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockData);
      }
    });

    it('should validate response with Zod schema', async () => {
      const schema = z.object({
        id: z.number(),
        name: z.string(),
      });
      const mockData = { id: 1, name: 'Test User' };

      server.use(
        http.get('https://api.example.com/users/1', () => {
          return HttpResponse.json(mockData);
        })
      );

      const result = await client.get('/users/1', { schema });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockData);
        expect(typeof result.data.id).toBe('number');
      }
    });
  });

  describe('Error responses', () => {
    it('should retry on 500 error and succeed', async () => {
      const mockData = { id: 1, name: 'Test User' };
      let attempts = 0;

      server.use(
        http.get('https://api.example.com/users/1', () => {
          attempts++;
          if (attempts < 3) {
            return HttpResponse.json({ error: 'Internal Server Error' }, { status: 500 });
          }
          return HttpResponse.json(mockData);
        })
      );

      const result = await client.get('/users/1', {
        retry: { attempts: 2, delay: 100 }
      });

      expect(attempts).toBe(3);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockData);
      }
    });

    it('should fail after max retries on 500 error', async () => {
      server.use(
        http.get('https://api.example.com/users/1', () => {
          return HttpResponse.json({ error: 'Internal Server Error' }, { status: 500 });
        })
      );

      const result = await client.get('/users/1', {
        retry: { attempts: 2, delay: 100 }
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('HTTP Error: 500');
      }
    });
  });

  describe('Timeout', () => {
    it('should timeout and reject with AbortError', async () => {
      server.use(
        http.get('https://api.example.com/users/1', async () => {
          // Symuluj opóźnienie dłuższe niż timeout
          await new Promise(resolve => setTimeout(resolve, 150));
          return HttpResponse.json({ id: 1 });
        })
      );

      const result = await client.get('/users/1', { timeout: 100 });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Request timeout after 100ms');
      }
    });
  });
});