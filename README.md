# Operación Black Friday

Proyecto académico de observabilidad y rendimiento para simular una plataforma bajo carga masiva tipo Black Friday.

La solución incluye una API en Node.js con endpoints diseñados para generar comportamiento normal, latencia, errores intermitentes y presión controlada de memoria. El entorno se ejecuta con Docker Compose e integra Prometheus para recolección de métricas, Grafana para visualización y k6 para pruebas de carga.

## Objetivo

Evaluar el comportamiento de la aplicación bajo distintos escenarios de carga, observando:

- Disponibilidad del servicio.
- Consumo de CPU.
- Uso de memoria RAM.
- Lag del event loop de Node.js.
- Latencia de las solicitudes.
- Errores HTTP.
- Throughput o solicitudes por segundo.

## Stack Tecnológico

- Node.js
- Express
- prom-client
- Docker y Docker Compose
- Prometheus
- Grafana
- k6

## Estructura

```text
black-friday-observabilidad/
|-- api/
|   |-- package.json
|   |-- server.js
|   |-- Dockerfile
|   `-- .dockerignore
|-- prometheus/
|   `-- prometheus.yml
|-- grafana/
|   |-- dashboards/
|   |   `-- black-friday-api.json
|   `-- provisioning/
|       |-- datasources/
|       |   `-- datasource.yml
|       `-- dashboards/
|           `-- dashboard.yml
|-- k6/
|   |-- carga-baja.js
|   |-- carga-media.js
|   |-- carga-alta.js
|   `-- soak-test.js
|-- docker-compose.yml
|-- README.md
`-- .gitignore
```

## Endpoints Implementados

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/` | Respuesta normal de la API. |
| GET | `/slow` | Simula respuestas lentas de 3 a 5 segundos. |
| GET | `/random-error` | Genera errores HTTP 500 de forma aleatoria. |
| GET | `/memory` | Acumula bloques de memoria para observar consumo de RAM. |
| GET | `/metrics` | Expone métricas en formato Prometheus. |
| GET | `/health` | Healthcheck liviano para Docker y verificación operativa. |

## Métricas Expuestas

Prometheus recolecta métricas estándar de Node.js y métricas personalizadas de la API:

- `up`
- `process_cpu_user_seconds_total`
- `process_resident_memory_bytes`
- `nodejs_eventloop_lag_seconds`
- `http_requests_total`
- `http_request_duration_seconds`
- `http_errors_total`

## Comandos Docker

Levantar los servicios:

```powershell
docker compose up -d --build --remove-orphans
```

Detener los servicios:

```powershell
docker compose down
```

Ver estado de los servicios:

```powershell
docker compose ps
```

Ver logs:

```powershell
docker compose logs
```

Si el proyecto se mueve de carpeta o Docker Desktop muestra errores de `mount source path`, recrear los contenedores desde esta carpeta:

```powershell
docker compose down --remove-orphans
docker compose up -d --build --remove-orphans
```

## URLs de Acceso

- API: http://localhost:3000/
- Endpoint lento: http://localhost:3000/slow
- Endpoint errores: http://localhost:3000/random-error
- Endpoint memoria: http://localhost:3000/memory
- Métricas: http://localhost:3000/metrics
- Healthcheck: http://localhost:3000/health
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

Credenciales iniciales de Grafana:

- Usuario: `admin`
- Contraseña: `admin`

## Pruebas k6

Los siguientes comandos están preparados para PowerShell usando Docker. Deben ejecutarse desde la raíz del proyecto.

Carga baja:

```powershell
docker run --rm -i -v "${PWD}/k6:/scripts" grafana/k6 run -e BASE_URL=http://host.docker.internal:3000 /scripts/carga-baja.js
```

Carga media:

```powershell
docker run --rm -i -v "${PWD}/k6:/scripts" grafana/k6 run -e BASE_URL=http://host.docker.internal:3000 /scripts/carga-media.js
```

Carga alta:

```powershell
docker run --rm -i -v "${PWD}/k6:/scripts" grafana/k6 run -e BASE_URL=http://host.docker.internal:3000 /scripts/carga-alta.js
```

Soak test:

```powershell
docker run --rm -i -v "${PWD}/k6:/scripts" grafana/k6 run -e BASE_URL=http://host.docker.internal:3000 /scripts/soak-test.js
```

## Escenarios de Prueba

| Escenario | Usuarios virtuales | Duración | Propósito |
| --- | ---: | --- | --- |
| Carga baja | 50 | 2 minutos | Validar comportamiento base con tráfico moderado. |
| Carga media | 100 | 5 minutos | Observar estabilidad con mayor concurrencia. |
| Carga alta | 200 | 10 minutos | Estresar la API y medir latencia, throughput y errores. |
| Soak test | 50 | 20 minutos | Observar degradación progresiva durante una ejecución prolongada. |

## Paneles de Grafana

El dashboard de Grafana permite observar:

- Disponibilidad del servicio.
- Consumo de CPU.
- Uso de memoria RAM.
- Lag del event loop Node.js.
- Solicitudes por segundo.
- Errores HTTP 500.
- Latencia P95.

## Resultados Obtenidos

| Escenario | Requests | Iteraciones | Latencia promedio | P95 | Errores |
| --- | ---: | ---: | ---: | ---: | ---: |
| Carga baja | 4,892 | 1,223 | 1.00 s | 4.60 s | 7.09% |
| Carga media | 17,260 | 4,315 | 1.00 s | 4.62 s | 7.50% |
| Carga alta | 72,484 | 24,075 | 1.33 s | 4.70 s | 9.90% |
| Soak test | 20,116 | 6,667 | 1.33 s | 4.71 s | 9.85% |

## Interpretación

Los errores HTTP observados son esperados porque el endpoint `/random-error` fue diseñado para generar errores aleatorios y permitir la validación de métricas de fallos.

El P95 alto se relaciona principalmente con el endpoint `/slow`, que simula respuestas demoradas de 3 a 5 segundos para representar consultas lentas, dependencias externas o procesos no optimizados.

El endpoint `/memory` permite observar presión sobre RAM. En escenarios de carga alta y soak test se usa de forma controlada para evitar agotar recursos del entorno local.
