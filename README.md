# Hotel Management System — Frontend

Frontend del sistema de gestión hotelera. Aplicación SPA construida con React, TypeScript, Vite y Tailwind CSS.

> El backend (Spring Boot + PostgreSQL) se ejecuta de forma independiente en `http://localhost:8080`.

---

## Requisitos previos

| Herramienta | Versión |
|-------------|---------|
| Node.js | 20+ |
| pnpm | Última |

---

## Instalación

### 1. Instalar dependencias

```bash
cd Frontend_Hotel
pnpm install
```

### 2. Ejecutar en desarrollo

```bash
pnpm dev
```

La aplicación se sirve en `http://localhost:5173`.

### 3. Build para producción

```bash
pnpm build
```

Los archivos compilados se generan en `dist/`.

### 4. Lint

```bash
pnpm lint
```

---

## Tecnologías

| Tecnología | Propósito |
|------------|-----------|
| React 19 | UI |
| TypeScript | Tipado estático |
| Vite 8 | Bundler / dev server |
| Apollo Client 4 | Cliente GraphQL |
| Tailwind CSS 4 | Estilos utilitarios |
| React Router 7 | Enrutamiento SPA |
| Recharts | Gráficos (dashboard) |
| Lucide React | Iconos |
| jwt-decode | Decodificación de JWT |

---

## Funcionalidades

- **Dashboard** — Resumen con gráficos de ocupación, ingresos y tendencias
- **Habitaciones** — CRUD con subida de imágenes
- **Reservas** — Calendario, creación, edición, check-in / check-out
- **Huéspedes** — Registro con historial de estadías
- **Facturación** — Facturación electrónica SUNAT
- **Caja** — Apertura/cierre de turno, egresos/ingresos
- **Empleados** — Gestión de personal con roles y turnos
- **Roles y permisos** — Matriz de permisos dinámica por módulo
- **Servicios adicionales** — Catálogo de servicios
