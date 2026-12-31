/**
 * Cadangan bila JWT_SECRET tidak ada di .env. Nilai sebenarnya wajib sama
 * dengan yang dipakai API Gateway, karena Gateway memverifikasi token yang
 * diterbitkan di sini.
 */
export const FALLBACK_JWT_SECRET = process.env.JWT_SECRET || (() => { throw new Error('Atur JWT_SECRET melalui ujilokal.py'); })();
