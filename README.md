# StudioBeat — Sistema de gestión de estudios de producción musical

Administrador de estudios de grabación (nombre, ubicación, tarifa por hora y estado) y sesiones asociadas
(artista, fecha, hora de inicio, hora de finalización y estado). La hora de finalización debe ser posterior a
la de inicio y no se permitirán sesiones activas superpuestas en un mismo estudio.

Aplicación web full-stack que nos ayuda a administrar **estudios de grabación** y las **sesiones** que se agendan en ellos (Caso de estudio 5 · Actividad entregable Unidad 3, Ingeniería Web II).

```
Frontend (React)  →  API REST (Express)  →  Base de datos (SQLite)  →  API REST  →  Frontend
     └── login / recuperación de contraseña: Supabase Auth (el backend valida el token) ──┘
```

## Funcionalidades

- CRUD completo de (GET, POST, PUT, DELETE) en los componentes de **Estudios** y **Sesiones** con una (relación 1:N).
- Inicio y cierre de sesión, recuperación de contraseña por correo y establecimiento de una nueva contraseña (Supabase).
- Rutas privadas protegidas en el frontend y endpoints protegidos en el backend (401 sin token válido).
- Línea de tiempo diaria que muestra la ocupación de cada estudio.
- Documentación Swagger/OpenAPI en `/api/docs` y colección de Postman.

## Reglas de negocio

| Regla | Respuesta |
| `hora_fin` debe ser posterior a `hora_inicio` | codigo 400 |
| No puede haber sesiones **activas** (`Programada` / `En curso`) superpuestas en el mismo estudio y fecha. Una sesión puede empezar justo cuando otra termina | codigo 409 |
| Las sesiones `Cancelada` y `Finalizada` no ocupan el estudio | — |
| Solo los estudios en estado `Activo` admiten sesiones activas | 409 |
| No se puede eliminar un estudio que tenga sesiones asociadas | 409 |
| Tarifa por hora: entero ≥ 0; fecha real `AAAA-MM-DD`; hora `HH:MM` | 400 |

## Tecnologías

React 19 + Vite + React Router · Node.js ≥ 22.13 + Express 5 · SQLite (`node:sqlite`, integrado en Node) · Supabase Auth · Swagger UI · `node:test`.

## Estructura

```
├── src/                      Frontend
│   ├── components/           Layout, RutaProtegida, formularios, línea de tiempo
│   ├── context/AuthContext   Sesión global (Context API)
│   ├── pages/                Login, Recuperar, NuevaContrasena, Inicio, Estudios, Sesiones
│   ├── services/             api.js (fetch + token) y supabase.js
│   └── Panel.jsx             Estado de los datos y operaciones CRUD
└── backend/
    ├── routes/               URL y verbos HTTP
    ├── controllers/          Capa HTTP (códigos de respuesta)
    ├── services/             Lógica de negocio y validaciones
    ├── models/               Acceso a datos (SQL)
    ├── middlewares/          autenticacion (seguridad) e idValido
    ├── config/               database.js e inicializar.js (tablas + datos de prueba)
    ├── docs/                 openapi.json y colección de Postman
    └── test/                 Pruebas automáticas
```

## Instalación y ejecución

Requisitos: **Node.js 22.13 o superior** y un proyecto gratuito en [Supabase](https://supabase.com).

### 1. Configurar Supabase Auth
1. Crea un proyecto en Supabase.
2. En **Authentication → Users** crea un usuario con correo y contraseña (desmarca la confirmación si quieres usarlo de inmediato).
3. En **Authentication → URL Configuration** agrega a *Redirect URLs*: `http://localhost:5173/nueva-contrasena`.
4. En **Project Settings → API** copia la *Project URL* y la clave *publishable/anon*.

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env  
npm start          
```
Al arrancar se crean las tablas y se cargan **datos de prueba** (3 estudios y 4 sesiones) una sola vez. Para reiniciar la base, detén el servidor y borra `backend/studiobeat.db`.

### 3. Frontend
```bash
npm install
cp .env.example .env      
npm run dev              
```

## Variables de entorno (sin secretos en el repositorio)

| Archivo | Variable | Descripción |
|---|---|---|
| `backend/.env` | `SUPABASE_URL` | URL del proyecto Supabase |
| | `SUPABASE_PUBLISHABLE_KEY` | Clave publishable/anon |
| | `PORT` (opcional) | Puerto de la API (3000) |
| | `FRONTEND_URL` (opcional) | Origen extra permitido por CORS |
| `.env` | `VITE_API_URL` | `http://localhost:3000/api` |
| | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Igual que arriba |

Los archivos `.env` están en `.gitignore`; solo se publican los `.env.example`.

## Endpoints

Todos requieren `Authorization: Bearer <access_token>` salvo `/salud`.

| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| GET | `/api/salud` | Estado de la API (pública) | 200 |
| GET / POST | `/api/estudios` | Listar / crear | 200, 201, 400, 401 |
| GET / PUT / DELETE | `/api/estudios/:id` | Consultar / actualizar / eliminar | 200, 204, 400, 401, 404, 409 |
| GET / POST | `/api/sesiones` | Listar / crear | 200, 201, 400, 401, 409 |
| GET / PUT / DELETE | `/api/sesiones/:id` | Consultar / actualizar / eliminar | 200, 204, 400, 401, 404, 409 |

Modelos de datos:
- **Estudio**: `nombre`, `ubicacion`, `tarifa_hora`, `estado` (`Activo` | `Mantenimiento` | `Inactivo`)
- **Sesión**: `estudio_id`, `artista`, `fecha`, `hora_inicio`, `hora_fin`, `estado` (`Programada` | `En curso` | `Finalizada` | `Cancelada`)

