import { setupServer } from 'msw/node';
import { beforeAll, afterEach, afterAll } from 'vitest';

const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());