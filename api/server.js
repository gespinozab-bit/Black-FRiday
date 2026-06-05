// Proyecto academico: Operación Black Friday
// API de prueba para observar rendimiento, errores y consumo de recursos bajo carga.

const express = require('express');
const client = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3000;

// Registro principal de metricas para Prometheus.
const register = new client.Registry();
client.collectDefaultMetrics({ register });

// Arreglo global usado por el endpoint /memory para simular crecimiento de memoria.
const memoryBlocks = [];

// Contador total de solicitudes HTTP recibidas.
const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total de solicitudes HTTP recibidas por la API.',
  labelNames: ['method', 'route', 'status_code'],
});

// Histograma para medir cuanto tarda cada solicitud HTTP.
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duracion de solicitudes HTTP en segundos.',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 3, 5, 10],
});

// Contador de errores HTTP 500 para observar fallas de la API.
const httpErrorCounter = new client.Counter({
  name: 'http_errors_total',
  help: 'Total de errores HTTP 500 generados por la API.',
  labelNames: ['method', 'route', 'status_code'],
});

register.registerMetric(httpRequestCounter);
register.registerMetric(httpRequestDuration);
register.registerMetric(httpErrorCounter);

// Middleware de observabilidad: mide cantidad, duracion y errores por request.
app.use((req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const durationInSeconds = Number(endTime - startTime) / 1e9;

    const route = req.route && req.route.path ? req.route.path : req.path;

    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode),
    };

    httpRequestCounter.inc(labels);
    httpRequestDuration.observe(labels, durationInSeconds);

    if (res.statusCode >= 500) {
      httpErrorCounter.inc(labels);
    }
  });

  next();
});

// Endpoint normal de la plataforma: responde rapido y confirma que la API funciona.
app.get('/', (req, res) => {
  res.json({
    proyecto: 'Operación Black Friday',
    estado: 'API funcionando correctamente',
    tipo: 'comportamiento normal',
  });
});

// Endpoint liviano para healthchecks de Docker.
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'black-friday-api',
  });
});

// Endpoint de metricas: Prometheus consulta esta ruta para recolectar datos.
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).json({
      error: 'Error generando metricas',
    });
  }
});

// Endpoint lento: simula consultas no optimizadas o servicios externos demorados.
app.get('/slow', async (req, res) => {
  const waitTimeMs = Math.floor(Math.random() * 2001) + 3000;

  await new Promise((resolve) => setTimeout(resolve, waitTimeMs));

  res.json({
    proyecto: 'Operación Black Friday',
    endpoint: '/slow',
    mensaje: 'Respuesta lenta simulada correctamente',
    tiempo_espera_ms: waitTimeMs,
    tiempo_espera_segundos: Number((waitTimeMs / 1000).toFixed(2)),
  });
});

// Endpoint con error aleatorio: falla cerca del 30% de las solicitudes.
app.get('/random-error', (req, res) => {
  const failureRate = 0.3;
  const shouldFail = Math.random() < failureRate;

  if (shouldFail) {
    return res.status(500).json({
      proyecto: 'Operación Black Friday',
      endpoint: '/random-error',
      error: 'Error intermitente simulado',
      probabilidad_error: '30%',
    });
  }

  return res.json({
    proyecto: 'Operación Black Friday',
    endpoint: '/random-error',
    mensaje: 'Solicitud procesada sin error',
    probabilidad_error: '30%',
  });
});

// Endpoint de memoria: acumula bloques para observar crecimiento de RAM en Grafana.
app.get('/memory', (req, res) => {
  const blockSizeMb = 1;
  const block = Buffer.alloc(blockSizeMb * 1024 * 1024, 'black-friday');
  memoryBlocks.push(block);

  res.json({
    proyecto: 'Operación Black Friday',
    endpoint: '/memory',
    mensaje: 'Bloque de memoria acumulado',
    bloques_acumulados: memoryBlocks.length,
    memoria_aproximada_mb: memoryBlocks.length * blockSizeMb,
  });
});

app.listen(PORT, () => {
  console.log(`API Operación Black Friday escuchando en puerto ${PORT}`);
});
