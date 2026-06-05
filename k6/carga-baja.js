// Proyecto academico: Operacion Black Friday
// Prueba de carga baja: valida el comportamiento basico de la API con trafico moderado.

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 50,
  duration: '2m',
};

export default function () {
  // Endpoint normal: debe responder rapido con HTTP 200.
  const home = http.get(`${BASE_URL}/`);
  check(home, {
    'GET / responde 200': (res) => res.status === 200,
  });

  // Endpoint lento: debe responder 200, aunque tarde entre 3 y 5 segundos.
  const slow = http.get(`${BASE_URL}/slow`);
  check(slow, {
    'GET /slow responde 200': (res) => res.status === 200,
  });

  // Endpoint con error intermitente: se acepta 200 o 500 porque el error es esperado.
  const randomError = http.get(`${BASE_URL}/random-error`);
  check(randomError, {
    'GET /random-error responde 200 o 500 esperado': (res) =>
      res.status === 200 || res.status === 500,
  });

  // Endpoint de memoria: acumula bloques para observar crecimiento de RAM.
  const memory = http.get(`${BASE_URL}/memory`);
  check(memory, {
    'GET /memory responde 200': (res) => res.status === 200,
  });

  sleep(1);
}
