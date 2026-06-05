// Proyecto academico: Operacion Black Friday
// Prueba de carga media: simula mas usuarios y pausas cortas entre acciones.

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 100,
  duration: '5m',
};

export default function () {
  // Endpoint normal de la plataforma.
  const home = http.get(`${BASE_URL}/`);
  check(home, {
    'GET / responde 200': (res) => res.status === 200,
  });
  sleep(0.5);

  // Consulta lenta o llamada externa demorada.
  const slow = http.get(`${BASE_URL}/slow`);
  check(slow, {
    'GET /slow responde 200': (res) => res.status === 200,
  });
  sleep(1);

  // Error intermitente esperado: el endpoint puede devolver 200 o 500.
  const randomError = http.get(`${BASE_URL}/random-error`);
  check(randomError, {
    'GET /random-error responde 200 o 500 esperado': (res) =>
      res.status === 200 || res.status === 500,
  });
  sleep(0.5);

  // Consumo progresivo de memoria para observar impacto en Grafana.
  const memory = http.get(`${BASE_URL}/memory`);
  check(memory, {
    'GET /memory responde 200': (res) => res.status === 200,
  });
  sleep(1);
}
