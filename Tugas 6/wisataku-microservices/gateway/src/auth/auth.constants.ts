/**
 * Wajib sama dengan JWT_SECRET di service-reservasi (penerbit token) dan .env.
 */
export const FALLBACK_JWT_SECRET = process.env.JWT_SECRET || (() => { throw new Error('Atur JWT_SECRET melalui ujilokal.py'); })();
