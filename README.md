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