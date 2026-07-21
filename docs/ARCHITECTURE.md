# Arquitectura — InvoiceTrack

## Visión General

InvoiceTrack es un sistema de gestión de facturas que sigue una arquitectura de tres capas (3-tier) desplegada con Docker Compose.

## Stack Tecnológico

| Capa | Tecnología | Puerto |
|------|-----------|--------|
| Frontend | React + Vite + TypeScript | 5173 |
| Backend (API) | Node.js + Express + TypeScript | 3001 |
| Base de Datos | PostgreSQL 16 | 5432 |

## Estructura del Proyecto

```
invoicetrack-app/
├── backend/
│   └── src/
│       ├── index.ts              # Entry point, middleware, registro de routers
│       ├── db/connection.ts      # Pool de conexiones PostgreSQL
│       ├── models/               # Interfaces y tipos del dominio
│       │   └── types.ts          # Tipos compartidos (Client, Invoice, InvoiceItem)
│       └── routes/               # Express routers (un archivo por recurso)
│           ├── health.ts
│           ├── invoices.ts
│           └── clients.ts
├── frontend/
│   └── src/
│       ├── App.tsx               # Router principal
│       └── pages/                # Páginas React
├── db/
│   └── init.sql                  # Schema + seed data
├── docs/
│   └── ARCHITECTURE.md           # Este archivo
└── docker-compose.yml            # Orquestación de servicios
```

## Patrones y Convenciones

### Registro de Routers

Cada recurso tiene su propio archivo en `backend/src/routes/`. Los routers se registran en `index.ts`:

```typescript
app.use('/api/recurso', recursoRoutes);
```

### Patrón de Route Handlers

```typescript
router.get('/', async (req, res, next) => {
  try {
    // lógica
    res.json(result);
  } catch (error) {
    next(error);  // delega al error handler global
  }
});
```

### Base de Datos

- Conexión via pool (`pg.Pool`) configurado en `backend/src/db/connection.ts`
- Queries parametrizadas con `$1, $2, $3` — NUNCA interpolación de strings
- UUIDs como primary keys (generados por PostgreSQL)
- Timestamps con timezone (`TIMESTAMP WITH TIME ZONE`)

### Modelo de Datos

```
┌─────────────┐       ┌──────────────┐       ┌────────────────┐
│   clients   │──1:N──│   invoices   │──1:N──│ invoice_items  │
└─────────────┘       └──────────────┘       └────────────────┘
```

- **clients**: Clientes con datos fiscales (tax_id, country)
- **invoices**: Facturas con cálculo automático de impuestos (13% IVA)
- **invoice_items**: Líneas de detalle de cada factura

### Convenciones de Naming

| Contexto | Convención | Ejemplo |
|----------|-----------|---------|
| Archivos | kebab-case | `invoice-routes.ts` |
| Variables/funciones | camelCase | `clientId`, `getTotalAmount` |
| Interfaces/Types | PascalCase | `Invoice`, `CreateInvoiceInput` |
| Tablas DB | snake_case plural | `invoice_items` |
| Columnas DB | snake_case | `client_id`, `created_at` |

### API Response Format

Listas retornan:
```json
{ "data": [...], "total": 5 }
```

Detalle retorna el objeto directamente:
```json
{ "id": "uuid", "name": "..." }
```

Errores retornan:
```json
{ "error": "Mensaje descriptivo" }
```

## Decisiones Arquitectónicas

1. **Sin ORM**: Se usa `pg` directamente con queries SQL para máximo control y performance.
2. **Sin carpeta services (por ahora)**: La lógica está en los route handlers. Al crecer, se debe extraer a `services/`.
3. **Docker para todo**: No se requiere instalar PostgreSQL localmente.
4. **Schema en init.sql**: No se usan migraciones aún. El schema se recrea al hacer `docker compose down -v && docker compose up`.
