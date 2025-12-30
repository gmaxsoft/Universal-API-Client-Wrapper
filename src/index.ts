import { ApiClient } from './core/ApiClient';

interface User {
  id: number;
  name: string;
}

const client = new ApiClient({
  baseUrl: 'https://jsonplaceholder.typicode.com',
  interceptors: {
    request: [
      async (config) => {
        console.log(`🚀 Sending ${config.method} request to ${config.url}`);
        return config;
      }
    ]
  }
});

async function run() {
  const result = await client.get<User>('/users/1');

  if (result.success) {
    // TypeScript podpowiada tutaj pola: id, name
    console.log('✅ User name:', result.data.name);
  } else {
    console.error('❌ Error:', result.error.message);
  }
}

run();