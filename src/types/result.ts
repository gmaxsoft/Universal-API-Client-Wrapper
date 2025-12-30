// src/types/result.ts

/**
 * Generyczny typ Result pozwala na obsługę błędów bez użycia wyjątków.
 * T - typ danych zwracanych przy sukcesie
 * E - typ błędu (domyślnie Error)
 */
export type Result<T, E = Error> = 
  | { success: true; data: T; error?: never } 
  | { success: false; data?: never; error: E };

// Pomocnicze funkcje do tworzenia obiektów Result
export const ok = <T>(data: T): Result<T, never> => ({ success: true, data });
export const fail = <E>(error: E): Result<never, E> => ({ success: false, error });