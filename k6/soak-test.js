// Proyecto academico: Operacion Black Friday
// Soak test: mantiene carga durante mas tiempo para observar degradacion progresiva.
//
// Esta prueba ayuda a responder:
// - La latencia aumento con el tiempo?
// - La memoria regreso a su estado inicial?
// - Existe indicio de fuga de memoria?
// - Que endpoint genero mas impacto?

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 50,
  duration: '20m',
  thresholds: {
    http_req_duration: ['p(95)<8000'],
    http_req_failed: ['rate<0.40'],
  },
};

const requestParams = {
  timeout: '10s',
};

export default function () {
  // Endpoint normal usado como referencia de latencia base.
  const home = http.get(`${BASE_URL}/`, requestParams);
  check(home, {
    'GET / responde 200': (res) => res.status === 200,
  });
  sleep(1);

  // Endpoint lento para ver si la latencia empeora durante una prueba prolongada.
  const slow = http.get(`${BASE_URL}/slow`, requestParams);
  check(slow, {
    'GET /slow responde 200': (res) => res.status === 200,
  });
  sleep(1);

  // Endpoint con errores esperados para observar estabilidad bajo fallas intermitentes.
  const randomError = http.get(`${BASE_URL}/random-error`, requestParams);
  check(randomError, {
    'GET /random-error responde 200 o 500 esperado': (res) =>
      res.status === 200 || res.status === 500,
  });
  sleep(1);

  // Muestra pequena de presion de memoria para observar tendencia sin agotar RAM.
  if (Math.random() < 0.02) {
    const memory = http.get(`${BASE_URL}/memory`, requestParams);
    check(memory, {
      'GET /memory responde 200': (res) => res.status === 200,
    });
  }

  sleep(2);
}
