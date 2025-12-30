import { z } from 'zod';
import { ApiClient } from './core/ApiClient';

// 1. Definicja schematu danych (Single Source of Truth)
const TodoSchema = z.object({
    userId: z.number(),
    id: z.number(),
    title: z.string(),
    completed: z.boolean(),
});

// Wyciągnięcie typu z Zod
type Todo = z.infer<typeof TodoSchema>;

// 2. Inicjalizacja klienta z "senioralną" konfiguracją
const client = new ApiClient({
    baseUrl: 'https://jsonplaceholder.typicode.com',
    headers: {
        'X-Client-Name': 'Senior-TS-Project',
    },
    interceptors: {
        request: [
            async (config) => {
                // Przykład: Dodawanie dynamicznego tokena (np. z localStorage)
                const token = 'fake-jwt-token';
                return {
                    ...config,
                    headers: { ...config.headers, Authorization: `Bearer ${token}` }
                };
            }
        ],
        response: [
            async (response) => {
                // Przykład: Globalne logowanie statusów
                console.log(`[API Response] ${response.status} - ${response.url}`);
                return response;
            }
        ]
    }
});

// 3. Funkcja demonstrująca użycie
async function runDemo() {
    console.log('--- Rozpoczynam pobieranie danych ---');

    // Przykład sukcesu z walidacją Zod i Generykiem
    const result = await client.get<Todo>('/todos/1', {
        schema: TodoSchema,
        timeout: 5000 // Własny timeout dla tego konkretnego zapytania
    });
    
    // Obsługa Result Pattern
    if (result.success) {
        // Tutaj TypeScript dokładnie wie, że data to Todo (id, title itd.)
        console.log('✅ Dane pobrane pomyślnie:', result.data.title);
    } else {
        // Tutaj mamy pełną informację o błędzie (sieciowy, walidacji lub HTTP)
        console.error('❌ Coś poszło nie tak:', result.error.message);
    }

    // Przykład obsługi błędu walidacji (symulacja błędnego schematu)
    console.log('\n--- Test walidacji (celowy błąd) ---');
    const WrongSchema = z.object({ id: z.string() }); // API zwraca number, my oczekujemy stringa

    const validationTest = await client.get('/todos/2', { schema: WrongSchema });
    if (!validationTest.success) {
        console.log('✅ Złapano błąd walidacji zgodnie z oczekiwaniami!');
    }

    // Przykład z retry (symulacja błędu wymagającego ponowienia poprzez nieprawidłowy URL)
    console.log('\n--- Przykład z retry (nieprawidłowy URL) ---');
    const retryClient = new ApiClient({
        baseUrl: 'https://invalid-url-that-will-fail.example.com'
    });
    const retryResult = await retryClient.get('/test', {
        timeout: 2000,
        retry: { attempts: 2, delay: 500 } // 2 próby retry z opóźnieniem 0.5s
    });
    if (!retryResult.success) {
        console.log('✅ Retry wykonane – błąd sieciowy:', retryResult.error.message);
    }
}

runDemo();