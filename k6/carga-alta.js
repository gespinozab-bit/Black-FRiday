// Proyecto academico: Operacion Black Friday
// Prueba de carga alta: estresa la API con mas usuarios y thresholds basicos.

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 200,
  duration: '10m',
  thresholds: {
    // Evalua si la mayoria de solicitudes se mantiene bajo un tiempo razonable.
    http_req_duration: ['p(95)<6000'],

    // Permite cierto porcentaje de fallos porque /random-error devuelve 500 a proposito.
    http_req_failed: ['rate<0.40'],
  },
};

const requestParams = {
  timeout: '10s',
};

export default function () {
  // Comportamiento normal de la plataforma.
  const home = http.get(`${BASE_URL}/`, requestParams);
  check(home, {
    'GET / responde 200': (res) => res.status === 200,
  });

  // Lentitud simulada para observar latencia alta.
  const slow = http.get(`${BASE_URL}/slow`, requestParams);
  check(slow, {
    'GET /slow responde 200': (res) => res.status === 200,
  });

  // Error intermitente esperado durante la prueba.
  const randomError = http.get(`${BASE_URL}/random-error`, requestParams);
  check(randomError, {
    'GET /random-error responde 200 o 500 esperado': (res) =>
      res.status === 200 || res.status === 500,
  });

  // Muestra pequena de presion de memoria; evita agotar RAM durante carga alta.
  if (Math.random() < 0.01) {
    const memory = http.get(`${BASE_URL}/memory`, requestParams);
    check(memory, {
      'GET /memory responde 200': (res) => res.status === 200,
    });
  }

  sleep(1);
}
