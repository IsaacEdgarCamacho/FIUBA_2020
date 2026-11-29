# Gestor Integral — Arquitectura técnica

**Versión:** 1.0  
**Estado:** Propuesta para aprobación  
**Alcance:** MVP  
**Proyecto:** `gestor-proyectos`

## 1. Objetivo

Gestor Integral es una aplicación web responsive y progresivamente instalable como PWA, destinada a administrar y realizar el seguimiento de proyectos académicos, tecnológicos, comerciales y personales.

El MVP debe proporcionar tres módulos principales:

1. Dashboard.
2. Gestión de proyectos.
3. Gestión de tareas.

La arquitectura debe permitir incorporar nuevas funcionalidades sin necesidad de reconstruir la aplicación.

## 2. Alcance arquitectónico

### 2.1. Incluido en el MVP

- Dashboard general.
- Creación, consulta, edición y eliminación de proyectos.
- Gestión de tareas asociadas obligatoriamente a proyectos.
- Vista general de tareas.
- Vista de lista y Kanban.
- Movimiento de tareas entre estados mediante arrastrar y soltar.
- Filtros y búsqueda.
- Seguimiento del progreso de proyectos.
- Historial de actividad.
- Autenticación de usuarios.
- Diseño responsive.
- PWA instalable.
- Temas claro y oscuro.

### 2.2. Excluido del MVP

- Subproyectos.
- Subtareas.
- Categorías personalizadas.
- Calendario.
- Notificaciones push.
- Notificaciones por correo.
- Trabajo offline completo.
- Inteligencia artificial.
- Automatizaciones.
- Módulos especializados de gestión académica y comercial.

La arquitectura deberá permitir ampliar estas funcionalidades posteriormente.

## 3. Tecnologías

| Capa | Tecnología |
|---|---|
| Interfaz | React |
| Lenguaje | TypeScript |
| Entorno de desarrollo y compilación | Vite |
| Estilos | Tailwind CSS |
| Base de datos | PostgreSQL |
| Backend administrado | Supabase |
| Autenticación | Supabase Auth |
| Seguridad de datos | Row Level Security |
| Control de versiones | Git |
| Repositorio | GitHub privado |
| Despliegue | GitHub Pages |
| Integración y despliegue continuo | GitHub Actions |
| Aplicación instalable | PWA |

No se incorporarán tecnologías adicionales sin justificar su necesidad y obtener aprobación.

## 4. Arquitectura general

La aplicación utilizará una arquitectura frontend desacoplada de los servicios de backend.

El frontend estará desarrollado con React y TypeScript y se comunicará con Supabase mediante su cliente oficial.

Supabase proporcionará:

- Autenticación.
- Base de datos PostgreSQL.
- API de acceso a datos.
- Políticas de seguridad RLS.

GitHub Pages alojará los archivos estáticos compilados por Vite.

La aplicación será una única solución responsive para computadoras, tablets y dispositivos Android.

## 5. Organización del código

Se conservará la estructura existente del proyecto y se agregarán componentes dentro de las carpetas actuales.

Estructura objetivo:

```text
gestor-proyectos/
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
│       └── deploy.yml
├── docs/
│   ├── arquitectura.md
│   ├── funcionalidades.md
│   └── roadmap.md
├── public/
│   ├── icons/
│   └── manifest.json
├── src/
│   ├── app/
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   └── tasks/
│   ├── lib/
│   ├── styles/
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

La estructura es una referencia de organización futura, no una autorización para crear o modificar archivos sin aprobación.

## 6. Módulos funcionales

### 6.1. Dashboard

Será la pantalla inicial de la aplicación.

Incluirá:

- Cantidad de proyectos activos.
- Cantidad de proyectos finalizados.
- Cantidad de tareas pendientes.
- Tareas vencidas.
- Próximos vencimientos.
- Progreso de cada proyecto.
- Actividad reciente.
- Acceso rápido para crear proyectos.
- Acceso rápido para crear tareas.

Los próximos vencimientos mostrarán inicialmente los siguientes siete días.

Los indicadores permitirán navegar a las secciones correspondientes con los filtros aplicados.

### 6.2. Proyectos

Permitirá:

- Crear proyectos.
- Consultar proyectos.
- Editar proyectos.
- Eliminar proyectos con confirmación.
- Consultar su progreso.
- Consultar sus tareas.
- Consultar su historial.

Las categorías iniciales serán:

- Académico.
- Tecnológico.
- Negocio.
- Personal.

Los estados serán:

- Pendiente.
- Activo.
- Pausado.
- Finalizado.

Las prioridades serán:

- Baja.
- Media.
- Alta.

La vista principal utilizará tarjetas.

Se incorporarán búsqueda por nombre y filtros por categoría, estado y prioridad.

### 6.3. Tareas

Cada tarea deberá estar asociada obligatoriamente a un proyecto.

Permitirá:

- Crear tareas.
- Editar tareas.
- Eliminar tareas.
- Consultar tareas generales.
- Consultar tareas de un proyecto.
- Cambiar estados.
- Establecer prioridades.
- Establecer fechas de inicio y vencimiento.
- Consultar tareas vencidas.
- Filtrar y ordenar resultados.

Los estados serán:

- Pendiente.
- En progreso.
- Completada.

Las vistas serán:

- Lista.
- Kanban.

La vista Kanban permitirá arrastrar tareas entre columnas. En dispositivos táctiles existirán controles alternativos para cambiar estados.

Al completar una tarea se registrará automáticamente la fecha de finalización. Si se reabre, se limpiará esa fecha.

## 7. Modelo de datos

La aplicación utilizará PostgreSQL mediante Supabase.

### 7.1. Tabla projects

| Campo | Tipo conceptual |
|---|---|
| id | UUID, clave primaria |
| owner_id | UUID, usuario propietario |
| name | Texto obligatorio |
| description | Texto opcional |
| category | Categoría controlada |
| priority | Prioridad controlada |
| status | Estado controlado |
| start_date | Fecha opcional |
| end_date | Fecha opcional |
| created_at | Fecha y hora |
| updated_at | Fecha y hora |

### 7.2. Tabla tasks

| Campo | Tipo conceptual |
|---|---|
| id | UUID, clave primaria |
| project_id | UUID, proyecto asociado |
| owner_id | UUID, usuario propietario |
| title | Texto obligatorio |
| description | Texto opcional |
| priority | Prioridad controlada |
| status | Estado controlado |
| start_date | Fecha opcional |
| due_date | Fecha opcional |
| completed_at | Fecha y hora opcional |
| created_at | Fecha y hora |
| updated_at | Fecha y hora |

### 7.3. Tabla activity_logs

| Campo | Tipo conceptual |
|---|---|
| id | UUID, clave primaria |
| owner_id | UUID, usuario responsable |
| project_id | UUID, proyecto relacionado |
| task_id | UUID opcional, tarea relacionada |
| event_type | Tipo de acontecimiento |
| description | Descripción legible |
| created_at | Fecha y hora |

### 7.4. Relaciones

- Un usuario puede tener múltiples proyectos.
- Cada proyecto pertenece a un usuario.
- Un proyecto puede tener múltiples tareas.
- Cada tarea pertenece obligatoriamente a un proyecto.
- Un proyecto puede tener múltiples acontecimientos.
- Un acontecimiento puede relacionarse opcionalmente con una tarea.

Se utilizarán claves foráneas y restricciones para garantizar que las tareas pertenezcan al mismo usuario que sus proyectos.

El historial de eliminación de tareas podrá conservarse desvinculando la referencia a la tarea eliminada.

La eliminación de un proyecto eliminará en cascada sus tareas y su historial.

## 8. Cálculo del progreso

El progreso se calculará dinámicamente:

**Progreso = tareas completadas / total de tareas × 100**

Cuando el proyecto no tenga tareas, el progreso será 0 %.

No se almacenará un porcentaje independiente en la base de datos.

## 9. Historial de actividad

Se registrarán acontecimientos relevantes:

- Creación y modificación de proyectos.
- Cambios de estado y prioridad.
- Creación, modificación y eliminación de tareas.
- Cambios de estado de tareas.
- Finalización de tareas.

El historial servirá para mostrar actividad reciente en el Dashboard y en cada proyecto.

No será un sistema de auditoría legal ni conservará versiones anteriores de los registros.

## 10. Autenticación

Se utilizará Supabase Auth con correo electrónico y contraseña.

Se incluirán:

- Registro controlado.
- Inicio de sesión.
- Cierre de sesión.
- Verificación de correo electrónico.
- Recuperación de contraseña.
- Protección de rutas privadas.

El registro público estará deshabilitado inicialmente.

La incorporación de nuevos usuarios será administrada mediante mecanismos seguros de Supabase.

No se expondrán claves administrativas ni credenciales privilegiadas en el frontend.

## 11. Seguridad

Se aplicarán las siguientes reglas:

- RLS habilitado en todas las tablas con datos privados.
- Cada usuario podrá consultar y modificar exclusivamente sus propios registros.
- Las tareas deberán pertenecer al mismo usuario que sus proyectos.
- Las validaciones se implementarán tanto en frontend como en PostgreSQL.
- Las operaciones sensibles se ejecutarán mediante mecanismos seguros del backend.
- Las credenciales privilegiadas permanecerán fuera del repositorio.
- Se utilizará HTTPS en producción.

## 12. Interfaz y experiencia de uso

### 12.1. Diseño

- Tema oscuro predeterminado.
- Tema claro opcional.
- Selector de apariencia.
- Preferencia visual persistente.
- Diseño moderno y minimalista.
- Interfaz responsive.

### 12.2. Navegación

La navegación principal tendrá:

- Dashboard.
- Proyectos.
- Tareas.
- Configuración.

En computadora se utilizará una barra lateral izquierda contraíble.

En dispositivos móviles se implementará una navegación adaptada al espacio disponible.

### 12.3. Idioma y fechas

- Idioma inicial: español.
- Formato de fecha: DD/MM/AAAA.
- Zona horaria inicial: America/Argentina/Buenos_Aires.

Las fechas de vencimiento se interpretarán respetando la zona horaria configurada.

## 13. Notificaciones

El MVP incluirá únicamente avisos visuales dentro de la aplicación:

- Identificación de tareas vencidas.
- Próximos vencimientos.
- Indicadores de estado.

No se implementarán notificaciones push, correos automáticos ni recordatorios programados en esta etapa.

## 14. Aplicación PWA

La aplicación podrá instalarse en dispositivos Android compatibles.

Se incorporarán:

- Web App Manifest.
- Iconos.
- Configuración de instalación.
- Service Worker.
- Estrategia de caché para recursos estáticos.

No se garantizará funcionamiento offline completo ni sincronización de datos sin conexión en el MVP.

## 15. Publicación y despliegue

El repositorio será privado en GitHub.

El despliegue se realizará mediante GitHub Actions.

Flujo previsto:

1. Desarrollo local.
2. Trabajo en ramas.
3. Ejecución de pruebas.
4. Compilación.
5. Integración en main.
6. Verificaciones automáticas.
7. Publicación en GitHub Pages.

Se utilizará Vite con configuración compatible con la URL del repositorio y HashRouter.

Antes de producción se verificará la disponibilidad de GitHub Pages para repositorios privados según el plan contratado.

El frontend publicado será potencialmente accesible públicamente. La privacidad de los datos dependerá de autenticación y RLS.

## 16. Copias de seguridad

Se utilizarán:

1. Respaldos automáticos disponibles en el plan de Supabase contratado.
2. Exportaciones adicionales de la base de datos.
3. Almacenamiento seguro de las exportaciones fuera del repositorio.

Se documentarán la frecuencia de exportación, retención y procedimiento de restauración.

Se realizará una prueba de restauración antes de considerar completa la preparación para producción.

## 17. Calidad y pruebas

Se establecerán criterios de calidad:

- TypeScript estricto.
- Componentes reutilizables.
- Separación de responsabilidades.
- Validación de formularios.
- Manejo consistente de errores.
- Pruebas unitarias.
- Pruebas de integración.
- Verificación de permisos y RLS.
- Compilación satisfactoria antes del despliegue.
- Documentación actualizada.

## 18. Principios de evolución

La arquitectura deberá permitir incorporar:

- Subproyectos.
- Subtareas.
- Categorías personalizadas.
- Calendario.
- Notificaciones push.
- Trabajo offline.
- Automatizaciones.
- Inteligencia artificial.
- Módulos académicos y comerciales especializados.

Estas funcionalidades no deberán incorporarse al MVP sin una decisión explícita.

## 19. Reglas de desarrollo

Todo el trabajo deberá realizarse exclusivamente dentro de `gestor-proyectos`.

Se deberá:

- Respetar la estructura existente.
- Revisar los archivos antes de modificarlos.
- No eliminar ni renombrar elementos sin autorización.
- No cambiar tecnologías aprobadas unilateralmente.
- No instalar dependencias sin justificar su finalidad.
- No ejecutar operaciones destructivas sin autorización.
- Mantener la documentación actualizada.
- Verificar los resultados de cada etapa.
- Consultar antes de introducir cambios importantes en la arquitectura.

## 20. Criterio de finalización del MVP

El MVP se considerará completo cuando:

- Los usuarios autorizados puedan iniciar sesión.
- Los datos estén protegidos mediante RLS.
- Se puedan crear, modificar y eliminar proyectos.
- Se puedan crear, modificar y eliminar tareas.
- Las tareas estén asociadas obligatoriamente a proyectos.
- Funcionen las vistas de lista y Kanban.
- El progreso se calcule correctamente.
- El historial de actividad funcione.
- El Dashboard muestre indicadores correctos.
- La aplicación funcione en computadora, tablet y Android.
- Se pueda instalar como PWA.
- Las pruebas y verificaciones de seguridad sean satisfactorias.
- La publicación automatizada funcione correctamente.