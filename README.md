# Universal API Client Wrapper (z Pattern Matching i Retry Logic)

Wysokopoziomowy wrapper na fetch, który automatycznie mapuje odpowiedzi z backendu na modele domenowe, obsługuje odświeżanie tokenów i posiada generyczny mechanizm obsługi błędów.

## Instalacja

```bash
npm install
```

Aby uruchomić testy:

```bash
npm test
```

## Technologie wykorzystane w projekcie

### Główne zależności
- **TypeScript 5.9.3** - język programowania z typowaniem statycznym
- **Zod 4.2.1** - biblioteka do walidacji schematów i runtime type checking

### Narzędzia deweloperskie
- **Vitest 4.0.16** - szybki framework testowy oparty na Vite
- **MSW (Mock Service Worker) 2.12.7** - narzędzie do mockowania żądań HTTP w testach
- **ESLint 9.39.2** - linter do analizy jakości kodu
- **Prettier 3.7.4** - formatter kodu
- **tsup 8.5.1** - szybki bundler TypeScript
- **tsx 4.21.0** - TypeScript executor

### Konfiguracja
- **@typescript-eslint/eslint-plugin** - reguły ESLint dla TypeScript
- **@vitest/coverage-v8** - narzędzie do generowania raportów pokrycia testami

## Struktura projektu

```
src/
├── core/
│   ├── ApiClient.ts    # Główna klasa klienta API
│   └── types.ts        # Typy dla konfiguracji klienta
├── interceptors/       # Moduły dla interceptorów
├── types/
│   └── result.ts       # Typ Result dla obsługi błędów
├── utils/              # Narzędzia pomocnicze
├── validation/         # Moduły walidacji
└── __tests__/          # Testy jednostkowe
    ├── ApiClient.test.ts  # Testy dla ApiClient
    ├── setup.ts           # Konfiguracja MSW dla testów
    └── handlers.ts        # (Nie używane) Placeholder dla handlerów MSW
```


## Funkcjonalności

- Automatyczna obsługa retry z exponential backoff dla błędów 5xx i timeout.
- Obsługa timeout z AbortController.
- Walidacja odpowiedzi przy użyciu Zod.
- Interceptory dla żądań i odpowiedzi.
- Bezpieczna obsługa błędów z typem Result.

## Testy jednostkowe

Projekt wykorzystuje **Vitest** jako framework testowy oraz **MSW (Mock Service Worker)** do mockowania żądań HTTP w środowisku testowym.

### Uruchamianie testów

```bash
# Uruchomienie testów w trybie watch
npm test

# Uruchomienie testów jednorazowo
npm test -- --run

# Uruchomienie testów z pokryciem
npm test -- --coverage
```

### Pokrycie testami

Testy jednostkowe pokrywają następujące scenariusze:

#### ✅ Testy pomyślnych odpowiedzi
- Obsługa żądań GET z odpowiedzią JSON
- Obsługa żądań POST z ciałem i odpowiedzią
- Walidacja odpowiedzi przy użyciu schematów Zod

#### ❌ Testy obsługi błędów
- Mechanizm retry dla błędów 5xx z konfigurowalną liczbą prób
- Obsługa timeout z AbortController
- Właściwa obsługa błędów po wyczerpaniu wszystkich prób retry

### Konfiguracja testów

Plik `vitest.config.mjs` zawiera konfigurację testów:
- Środowisko: Node.js
- Globals: włączone (dostęp do `describe`, `it`, `expect` bez importów)
- Setup files: automatyczne ładowanie `src/__tests__/setup.ts` dla konfiguracji MSW

### Przykład testu

```typescript
import { describe, it, expect } from 'vitest';
import { ApiClient } from '../core/ApiClient';

describe('ApiClient', () => {
  const client = new ApiClient({ baseUrl: 'https://api.example.com' });

  it('should handle GET request with JSON response', async () => {
    const result = await client.get('/users/1');
    expect(result.success).toBe(true);
  });
});
```