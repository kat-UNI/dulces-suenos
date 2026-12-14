<div align="center">

# Dulces Sueños

### Tienda cloud para bebé en Huacho, Lima

Ropa, accesorios y esenciales para bebé con experiencia de compra completa, panel administrativo, inventario inteligente y arquitectura serverless lista para Vercel.

<br/>

![Next.js](https://img.shields.io/badge/Next.js%2014-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Neon](https://img.shields.io/badge/Neon%20PostgreSQL-00E09E?style=for-the-badge&logo=postgresql&logoColor=black)
![Drizzle ORM](https://img.shields.io/badge/Drizzle%20ORM-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

<br/>

**App Router · Auth.js · Vercel Blob · Resend · Recharts · Zod · Server Actions**

</div>

---

## Vista del proyecto

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/home.png" alt="Inicio Dulces Sueños" />
      <p align="center"><b>Inicio</b></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/catalogo.png" alt="Catálogo Dulces Sueños" />
      <p align="center"><b>Catálogo con filtros</b></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/canastilla.png" alt="Canastilla de regalo" />
      <p align="center"><b>Canastilla de regalo</b></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/login.png" alt="Ingreso de cuenta" />
      <p align="center"><b>Ingreso / registro</b></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/checkout.svg" alt="Checkout" />
      <p align="center"><b>Checkout con pago simulado</b></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/admin-dashboard.svg" alt="Panel de administración" />
      <p align="center"><b>Panel admin con analítica</b></p>
    </td>
  </tr>
</table>

---

## Índice

- [Características](#características)
- [Arquitectura cloud](#arquitectura-cloud)
- [Demo rápida](#demo-rápida)
- [Instalación local](#instalación-local)
- [Variables de entorno](#variables-de-entorno)
- [Base de datos](#base-de-datos)
- [Estructura](#estructura)
- [Deploy en Vercel](#deploy-en-vercel)
- [Calidad y seguridad](#calidad-y-seguridad)

---

## Características

<table>
<tr>
<td width="50%">

### Cliente

- Catálogo con búsqueda, categorías, talla, edad, color, precio y ordenamiento.
- Detalle con galería, variantes, stock en vivo y favoritos.
- Carrito persistente en `localStorage`.
- Checkout con entrega o recojo, Yape/Plin/tarjeta simulados y notas.
- Canastilla de regalo con tarjeta personalizada y envoltura premium.
- Cuenta con perfil, bebés, direcciones, pedidos y favoritos.
- Seguimiento por código de pedido.
- Soporte con WhatsApp, FAQ, guía de tallas y devoluciones.

</td>
<td width="50%">

### Administración

- Dashboard con ventas, pedidos, productos, clientes y tops.
- Gráficos con **Recharts**: ventas por mes y torta por categoría.
- CRUD de productos, variantes e imágenes con **Vercel Blob**.
- Inventario por variante con stock mínimo y alertas automáticas.
- Proveedores y órdenes de reabastecimiento.
- El stock baja al vender y sube al recibir mercadería.
- Pedidos con cambio de estado y correo al cliente vía Resend.
- Campañas segmentadas por edad del bebé.
- Tickets de soporte con resolución desde el panel.

</td>
</tr>
</table>

---

## Arquitectura cloud

```mermaid
flowchart LR
  U[Cliente / Admin] --> V[Vercel<br/>Next.js 14 App Router]
  V --> A[Auth.js<br/>Credentials + Google]
  V --> D[Drizzle ORM]
  D --> N[(Neon PostgreSQL<br/>Serverless)]
  V --> B[Vercel Blob<br/>Imágenes]
  V --> R[Resend<br/>Correos]
  V --> W[WhatsApp<br/>Soporte]
  V --> C[Recharts<br/>Dashboard]
```

| Capa | Tecnología | Uso |
|---|---|---|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind, shadcn/ui style | UI responsive mobile-first |
| Backend | Server Actions, Route Handlers, Zod | Lógica transaccional y validación |
| Base de datos | Neon PostgreSQL + Drizzle ORM | Usuarios, productos, pedidos, inventario y campañas |
| Auth | Auth.js v5 + bcrypt | Sesión JWT, roles `admin` / `customer`, Google opcional |
| Archivos | Vercel Blob | Imágenes de productos |
| Email | Resend | Confirmaciones, cambios de estado y campañas |
| Deploy | Vercel | Preview/production, variables de entorno y dominios |

---

## Demo rápida

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@dulcessuenos.pe` | `Admin123!` |
| Cliente | `maria@example.com` | `Cliente123!` |

> Credenciales demo para revisión académica. Cámbialas o elimínalas antes de producción.

---

## Instalación local

Requisitos: **Node.js 20+**, **npm** y una base Neon.

```powershell
git clone https://github.com/kat-UNI/dulces-suenos.git
cd dulces-suenos
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Abre **http://localhost:3000** en tu navegador.

### Scripts útiles

```powershell
npm run dev          # Desarrollo
npm run build        # Build de producción
npm run start        # Servidor productivo local
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run db:generate  # Generar migración Drizzle
npm run db:migrate   # Aplicar migraciones en Neon
npm run db:seed      # Cargar data demo
npm run db:studio    # Abrir Drizzle Studio
```

---

## Variables de entorno

Copia `.env.example` como `.env` y completa los valores. **Nunca subas `.env` a GitHub**: ya está ignorado en `.gitignore`.

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Dulces Sueños
NEXT_PUBLIC_WHATSAPP_NUMBER=51999999999

# Auth.js
AUTH_SECRET=tu_secreto_largo_y_aleatorio
AUTH_URL=http://localhost:3000
AUTH_TRUST_HOST=true
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Neon PostgreSQL (cadena pooled)
DATABASE_URL=postgresql://usuario:password@host/neondb?sslmode=require

# Vercel Blob (imágenes)
BLOB_READ_WRITE_TOKEN=

# Resend (correos)
RESEND_API_KEY=
EMAIL_FROM=Dulces Sueños <onboarding@resend.dev>

# Pago simulado / integrable
PAYMENT_PROVIDER=simulated
```

Sin `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY` o claves de Google, la app sigue funcionando en modo local/simulado y muestra mensajes claros cuando una función externa no está configurada.

---

## Base de datos

Esquema relacional en `src/db/schema.ts`, con índices, llaves foráneas, enums y relaciones Drizzle:

`users` · `babies` · `addresses` · `categories` · `products` · `product_variants` · `product_images` · `orders` · `order_items` · `payments` · `suppliers` · `purchase_orders` · `purchase_order_items` · `favorites` · `support_tickets` · `campaigns` + tablas de Auth.js.

Incluye seed con **22 productos en soles**, variantes por talla/color, imágenes, proveedor/cliente demo y pedido de ejemplo.

```powershell
# 1. Crea el proyecto en neon.tech (PostgreSQL, región aws-us-east-2)
# 2. Copia la cadena Pooled a DATABASE_URL
npm run db:migrate
npm run db:seed
```

Migración generada: `drizzle/0000_nosy_magik.sql`.

---

## Estructura

```text
dulces-suenos/
├─ docs/screenshots/        Capturas del README
├─ drizzle/                 Migraciones SQL
├─ public/                  Assets estáticos
├─ src/
│  ├─ actions/              Server Actions (auth, cuenta, pedidos, admin, soporte, upload)
│  ├─ app/
│  │  ├─ admin/             Dashboard, productos, pedidos, inventario, clientes, campañas
│  │  ├─ api/               Auth, upload, favoritos y productos por slug
│  │  ├─ canastilla/        Constructor de regalo
│  │  ├─ carrito/ checkout/ pedido/
│  │  ├─ catalogo/ producto/[slug]/
│  │  ├─ cuenta/            Perfil, pedidos y favoritos
│  │  └─ soporte/           Ayuda, tallas, devoluciones y WhatsApp
│  ├─ components/           UI, layout, cart, products, account, admin, support
│  ├─ db/                   schema.ts, index.ts, seed.ts
│  └─ lib/                  auth, catalog, orders, validators, utils
├─ middleware.ts            Protección de rutas por sesión/rol
└─ drizzle.config.ts
```

---

## Deploy en Vercel

1. Importa este repositorio en [vercel.com/new](https://vercel.com/new).
2. Framework: **Next.js**. Root Directory: `./`.
3. Agrega las variables de entorno en **Production, Preview y Development**.
4. Usa la cadena **pooled** de Neon en `DATABASE_URL`.
5. Cambia `AUTH_URL` y `NEXT_PUBLIC_APP_URL` al dominio real de Vercel.
6. Haz redeploy.

> En Vercel, crea además un Blob Store o pega `BLOB_READ_WRITE_TOKEN` para activar la subida real de imágenes.

---

## Calidad y seguridad

- TypeScript estricto y ESLint sin warnings.
- Validación con Zod en formularios, checkout y server actions.
- Contraseñas con hash bcrypt.
- Middleware por rol para `/admin` y `/cuenta`.
- Transacción al crear pedidos: valida stock, descuenta inventario, crea orden, ítems y pago.
- `loading.tsx`, `error.tsx` y `not-found.tsx` personalizados.
- SEO básico con metadata, Open Graph y datos de contacto.
- Sin secretos versionados: `.env` está excluido por `.gitignore`.

```powershell
npm run typecheck
npm run lint
npm run build
```

---

<div align="center">

### Dulces Sueños

Proyecto académico de **Cloud Computing** — Ingeniería Informática  
Next.js · Neon · Drizzle · Auth.js · Vercel Blob · Resend · Recharts

</div>
