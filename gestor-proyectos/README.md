# Gestor Integral

Aplicación web progresiva (PWA) para administrar y realizar el seguimiento de proyectos académicos, tecnológicos, comerciales y personales.

## 1. Descripción

Gestor Integral centraliza la gestión de proyectos y tareas en una única aplicación.

Permite organizar proyectos por categorías, establecer prioridades, administrar tareas, controlar vencimientos y consultar el progreso general desde un Dashboard.

Está diseñada para utilizarse desde computadoras, tablets y dispositivos Android.

## 2. Objetivos

- Centralizar todos los proyectos.
- Organizar tareas por proyecto.
- Controlar fechas de vencimiento.
- Identificar prioridades.
- Medir el progreso.
- Consultar actividad reciente.
- Acceder desde distintos dispositivos.

## 3. Funcionalidades del MVP

### Dashboard
- Resumen general de proyectos y tareas.
- Identificación de tareas vencidas.
- Próximos vencimientos.
- Progreso por proyecto.
- Actividad reciente.
- Acciones rápidas.

### Proyectos
- Crear, consultar, editar y eliminar proyectos.
- Clasificar por categoría.
- Definir estado y prioridad.
- Consultar estadísticas.
- Visualizar tareas e historial.

### Tareas
- Crear, consultar, editar y eliminar tareas.
- Asociarlas obligatoriamente a proyectos.
- Administrar estados y prioridades.
- Controlar fechas.
- Identificar vencimientos.
- Utilizar vista de lista y Kanban.

### Configuración
- Tema oscuro y claro.
- Preferencias básicas.
- Cierre de sesión.

## 4. Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend | React |
| Lenguaje | TypeScript |
| Herramienta de desarrollo | Vite |
| Estilos | Tailwind CSS |
| Backend | Supabase |
| Base de datos | PostgreSQL |
| Autenticación | Supabase Auth |
| Hosting | GitHub Pages |
| Automatización | GitHub Actions |
| Aplicación instalable | PWA |

## 5. Estructura del proyecto

```text
gestor-proyectos/
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
├── docs/
│   ├── arquitectura.md
│   ├── funcionalidades.md
│   └── roadmap.md
├── public/
│   └── icons/
├── src/
│   ├── app/
│   │   └── App.tsx
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   └── tasks/
│   ├── lib/
│   ├── styles/
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .nvmrc
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

La estructura podrá ampliarse durante el desarrollo respetando la arquitectura aprobada.

## 6. Requisitos para desarrollar

- Ubuntu 24.04 o Windows 11.
- Node.js 22.12 o posterior y npm. La versión utilizada para este scaffold está en `.nvmrc` (Node.js 24.22.3).
- Visual Studio Code.
- Git.
- Cuenta de GitHub.
- Proyecto Supabase configurado.
- GitHub Copilot Agent para asistencia durante el desarrollo.

## 7. Instalación y ejecución local

Desde la raíz del repositorio:

1. Clonar el repositorio.
2. Ingresar a `gestor-proyectos`.
3. Seleccionar Node.js 24.22.3 (con NVM, ejecutar `nvm use`).
4. Instalar las dependencias desde el lockfile.
5. Ejecutar el servidor de desarrollo.

Comandos:

```bash
npm ci
npm run dev
```

Para verificar la compilación de producción:

```bash
npm test
npm run build
npm run lint
```

La aplicación requiere la configuración de Supabase mediante variables de entorno para autenticación y persistencia; ver la sección 14.

## 8. Variables de entorno

La aplicación necesitará las variables públicas de conexión con Supabase:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

El archivo `.env` no deberá subirse al repositorio.

Se deberá proporcionar un archivo `.env.example` sin credenciales reales.

También se acepta `VITE_SUPABASE_ANON_KEY` para instalaciones existentes. En ambos casos se utiliza exclusivamente una clave pública (publishable o anon); nunca se deberá incluir la clave `service_role` en el frontend.

## 9. Documentación

La documentación técnica y funcional se encuentra en `docs/`.

- `docs/arquitectura.md`: arquitectura técnica y modelo de datos.
- `docs/funcionalidades.md`: especificación funcional.
- `docs/roadmap.md`: etapas de desarrollo.
- `.github/copilot-instructions.md`: reglas de trabajo para GitHub Copilot Agent.

## 10. Publicación

La aplicación se publicará mediante GitHub Pages.

El proceso de integración y despliegue continuo utilizará GitHub Actions.

El frontend se conectará con Supabase para autenticación y persistencia de datos.

La publicación estará condicionada a verificar la compatibilidad del plan de GitHub con Pages para repositorios privados.

## 11. Seguridad

- Autenticación mediante Supabase Auth.
- Aislamiento de datos por usuario mediante políticas RLS forzadas en `projects`, `tasks` y `activity_logs`.
- Las políticas de lectura, inserción, actualización y eliminación verifican `owner_id = auth.uid()`.
- Validaciones en frontend y base de datos.
- Prohibición de incluir claves secretas en el frontend o repositorio.

## 12. Alcance futuro

Gestor Integral está pensado para evolucionar hacia una plataforma de gestión más amplia.

Entre las posibles incorporaciones futuras:

- Gestión académica.
- Materias y carreras.
- Apuntes y bibliografía.
- Gestión comercial.
- Subproyectos y subtareas.
- Calendario.
- Notificaciones.
- Automatizaciones.
- Inteligencia artificial.
- Reportes avanzados.

Estas funcionalidades no forman parte del MVP.

## 13. Estado del proyecto

**Estado actual:** MVP implementado y conectado a Supabase para uso local. La publicación en GitHub Pages y sus verificaciones de producción siguen pendientes.

## 14. Configuración de Supabase

1. Crear un proyecto en Supabase.
2. En un proyecto nuevo, aplicar las migraciones en orden: `20261129084240_initial_schema.sql`, `20261129104000_grant_authenticated_data_access.sql`, `20261129120000_harden_owner_rls.sql` y `20261129141113_harden_owner_integrity.sql`.
3. En proyectos ya existentes, aplicar solo las migraciones pendientes según el historial del proyecto; no volver a ejecutar la migración inicial ni migraciones ya aplicadas.
4. Deshabilitar el registro público si no se administrarán usuarios mediante invitaciones.
5. Crear usuarios autorizados desde Supabase Auth.
6. Copiar `.env.example` a `.env` y completar la URL y la clave pública.
7. Ejecutar `npm run dev`.

GitHub Actions espera los secretos `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`; como alternativa conserva compatibilidad con el secreto anterior `VITE_SUPABASE_ANON_KEY`. No se deben configurar claves secretas como secretos del frontend.

### Pruebas de aislamiento entre usuarios

Las pruebas de integración usan dos sesiones autenticadas con una clave pública; no usan `service_role`. Ejecutalas únicamente contra un proyecto Supabase aislado, con dos cuentas de prueba, porque crean registros temporales y los eliminan al terminar. No apuntes estas pruebas a producción ni a datos reales.

Configura en el entorno del proceso `RLS_TEST_SUPABASE_URL`, `RLS_TEST_SUPABASE_PUBLIC_KEY`, `RLS_TEST_USER_A_EMAIL`, `RLS_TEST_USER_A_PASSWORD`, `RLS_TEST_USER_B_EMAIL` y `RLS_TEST_USER_B_PASSWORD`, además de `RLS_TEST_CONFIRM_ISOLATED_PROJECT=YES`. Después ejecuta:

```bash
npm test -- src/lib/rls.integration.test.ts
```

Sin la configuración completa, la suite se omite. La prueba rechaza claves secretas o `service_role`.

## 15. Licencia

Proyecto de uso personal. La licencia y las condiciones de distribución se definirán antes de una eventual publicación del código como software abierto.