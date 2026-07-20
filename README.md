# InvoiceTrack

Sistema de gestión de facturas para el **Workshop Kiro IDE: Governance & Adopción**.

## Stack

- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React + Vite + TypeScript
- **Base de datos**: PostgreSQL 16
- **Orquestación**: Docker Compose

## Levantar la aplicación

```bash
# Levantar todos los servicios
docker compose up -d

# Verificar que están corriendo
docker compose ps
```

| Servicio | Puerto | URL |
|----------|--------|-----|
| PostgreSQL | 5432 | — |
| Backend (API) | 3001 | http://localhost:3001/api/health |
| Frontend | 5173 | http://localhost:5173 |

## Estructura

```
invoicetrack-workshop/
├── docker-compose.yml
├── backend/
│   └── src/
│       ├── index.ts          # Entry point
│       ├── db/connection.ts  # PostgreSQL pool
│       └── routes/           # Express routes
├── frontend/
│   └── src/
│       ├── App.tsx           # Router
│       └── pages/            # React pages
├── db/
│   └── init.sql              # Schema + seed data
└── .kiro/                    # ← Vacío (lo llenas en el workshop)
    ├── steering/
    └── hooks/
```

## API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/health | Health check |
| GET | /api/invoices | Listar facturas |
| GET | /api/invoices/search?q= | Buscar facturas |
| GET | /api/invoices/:id | Detalle de factura |
| POST | /api/invoices | Crear factura |
| PATCH | /api/invoices/:id/status | Cambiar estado |
| DELETE | /api/invoices/:id | Eliminar factura |
| GET | /api/clients | Listar clientes |
| GET | /api/clients/:id | Detalle de cliente |
| POST | /api/clients | Crear cliente |

## Notas del Workshop

Esta aplicación contiene **bugs intencionales** como parte del ejercicio:
- Se descubrirán durante el Día 1 del workshop
- Se corregirán usando Kiro IDE
- Se prevendrán con governance (Día 2)

**NO corrijas los bugs antes del workshop.**
