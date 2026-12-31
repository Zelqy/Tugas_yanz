// Load test sederhana untuk endpoint publik GET /v1/destinasi (Bab 5.3.6)
// Jalankan: k6 run load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50, // 50 pengguna virtual bersamaan
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'], // error rate < 1%
    http_req_duration: ['p(95)<500'], // 95% request di bawah 500 ms
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3008';

export default function () {
  const res = http.get(`${BASE_URL}/v1/destinasi`);

  check(res, {
    'status 200': (r) => r.status === 200,
    'body berupa array': (r) => Array.isArray(r.json()),
  });

  sleep(1);
}
