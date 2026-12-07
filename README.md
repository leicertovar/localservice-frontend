<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="src/assets/brand/horizontal-invertido.svg">
    <img src="src/assets/brand/horizontal.svg" alt="LocalService" width="360">
  </picture>
</p>

<h3 align="center">Aplicación web de LocalService</h3>

<p align="center">
  Plataforma para encontrar y contratar proveedores de servicios locales verificados,
  con paneles para clientes, proveedores y administradores.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white">
  <a href="https://local-service.site"><img alt="Sitio" src="https://img.shields.io/badge/demo-local--service.site-1a75ee"></a>
</p>

---

## Enlaces del proyecto

| Recurso | Enlace |
|---|---|
| Tablero de Jira | [Tablero Jira · SCRUM](https://servicioslocales.atlassian.net/jira/software/projects/SCRUM/boards/1?atlOrigin=eyJpIjoiM2ZiYzBkMDFlOTNiNDY1NWEwMGExZWMzY2Y1NjBlZDIiLCJwIjoiaiJ9) |
| Página web desplegada | [local-service.site](https://local-service.site) · [localservice.ds2.eleueleo.com](http://localservice.ds2.eleueleo.com) |
| API | [localservice-api.up.railway.app](https://localservice-api.up.railway.app) |
| Repositorios relacionados | `localservice-backend` (API Laravel) · `localservice-movil` (app Android) |

## Integrantes del grupo

| Integrante | Código |
|---|---|
| Leicer Tovar Chiripua | 2279391 |
| Isabel Sofía Montaño Riascos | 2366347 |
| Wuendi Nayelhi Rodríguez Plaza | 2366710 |

---

## Funcionalidades

**Clientes**
- Búsqueda de proveedores por categoría, ubicación y calificación.
- Solicitudes de servicio, comparación de cotizaciones y seguimiento del estado.
- Chat en tiempo real con el proveedor, reseñas con fotos y reporte de problemas.

**Proveedores**
- Registro con documentos (cédula, RUT y diploma) y verificación de identidad.
- Gestión de servicios, mapa de solicitudes, agenda y cotizaciones.
- Historial de trabajos, reseñas recibidas y disputas.

**Administradores**
- **Verificación de proveedores con IA**: casos por estado, puntaje de confianza, motivos por
  gravedad, comparación Registro / Teléfono / IA, documentos lado a lado, *Volver a evaluar* y
  métrica de acuerdo entre la IA y el administrador.
- Gestión de usuarios, moderación de reseñas y fotos denunciadas, reseñas atípicas, disputas y estadísticas.

**Transversal**
- Inicio de sesión con correo o Google, tema claro y oscuro, notificaciones.
- Términos de servicio y política de tratamiento de datos (`/terminos`, `/privacidad`) con
  aceptación obligatoria de nuevas versiones.

## Tecnologías

| Área | Herramientas |
|---|---|
| Interfaz | React 18 · TypeScript · Vite |
| Estilos y componentes | Tailwind CSS 3 · shadcn/ui (Radix) · lucide-react |
| Datos | Axios |
| Mapas | Leaflet (OpenStreetMap), en el panel del proveedor |
| Tiempo real | Laravel Echo + Pusher JS (Laravel Reverb) |
| Gráficas | Recharts |
| Pruebas | Vitest |

## Estructura

```
src/
├── assets/brand/        # Logos (isotipo, logotipo, imagotipo y horizontal, con versión invertida)
├── components/          # brand, auth, landing, legal, reusable y ui (shadcn)
├── pages/
│   ├── Autenticacion/   # Inicio de sesión y registro
│   ├── PanelCliente/
│   ├── PanelProveedor/
│   ├── PanelAdmin/      # sections/ por pestaña (VerificacionIASection, Resenas, Disputas…)
│   └── Legal/           # Términos y política de datos
├── services/            # Llamadas a la API por módulo
└── lib/api.ts           # Cliente Axios y URL de archivos
```

---

## Puesta en marcha local

### Requisitos

- Node.js 20 o superior y npm
- El [backend de LocalService](../localservice-backend) corriendo (por defecto en `http://localhost:8000`)

### Instalación

```bash
npm install
```

Crea un archivo `.env` en la raíz:

```env
VITE_API_URL=http://localhost:8000          # sin /api: el cliente lo agrega
VITE_GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
VITE_REVERB_APP_KEY=clave-de-reverb
VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=6001
VITE_REVERB_SCHEME=http
```

```bash
npm run dev                                  # http://localhost:8080
```

> El backend solo acepta peticiones (CORS) desde `FRONTEND_URL`, que por defecto es
> `http://localhost:8080`. Usa ese puerto en desarrollo.

## Comandos útiles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo en el puerto 8080 |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Sirve localmente la compilación de producción |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Ejecuta las pruebas con Vitest |

## Identidad visual

| Elemento | Valor |
|---|---|
| Azul marino | `#132651` |
| Azul | `#1a75ee` |
| Componente de logo | `<Logo />` en `src/components/brand` |

Los originales editables están en `design/logos-originales`.

---

<p align="center"><sub>Proyecto académico · LocalService © 2026</sub></p>
