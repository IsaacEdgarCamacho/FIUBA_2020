# Gestor Integral — Roadmap de desarrollo

**Documento:** `docs/roadmap.md`  
**Versión:** 1.0  
**Estado:** Borrador para aprobación

---

## 1. Objetivo

Establecer las etapas de desarrollo de Gestor Integral, definiendo objetivos, entregables y criterios de aceptación.

El desarrollo se realizará de manera incremental, utilizando GitHub Copilot Agent como asistente de implementación y manteniendo la supervisión técnica y funcional del proyecto.

Cada etapa deberá ser revisada y validada antes de comenzar la siguiente.

## 2. Metodología de trabajo

Se utilizará un desarrollo por etapas:

1. Definir el alcance de la etapa.
2. Preparar las instrucciones para Copilot Agent.
3. Ejecutar la implementación.
4. Revisar el código generado.
5. Ejecutar pruebas.
6. Corregir errores.
7. Aprobar la etapa.
8. Continuar con la siguiente.

Copilot deberá respetar obligatoriamente los documentos de arquitectura y funcionalidades aprobados.

No deberá implementar funcionalidades fuera del alcance definido sin autorización expresa.

## 3. Etapas de desarrollo

### Etapa 0 — Preparación del proyecto

**Objetivo:** preparar la estructura y las herramientas necesarias.

Tareas:

- Verificar el entorno de desarrollo.
- Inicializar el proyecto React + TypeScript con Vite.
- Configurar Tailwind CSS.
- Configurar TypeScript.
- Configurar ESLint y herramientas de calidad.
- Preparar la estructura de carpetas.
- Configurar Git y el repositorio.
- Crear la documentación técnica inicial.
- Preparar los archivos de configuración.

**Entregables:**

- Proyecto ejecutable localmente.
- Estructura inicial organizada.
- Dependencias instaladas.
- Configuración de desarrollo.
- Documentación incorporada.

**Criterios de aceptación:**

- La aplicación inicia correctamente.
- No existen errores de compilación.
- TypeScript está correctamente configurado.
- La estructura respeta `arquitectura.md`.

### Etapa 1 — Interfaz y navegación

**Objetivo:** construir la estructura visual general de la aplicación.

Tareas:

- Crear el diseño principal.
- Implementar la barra lateral.
- Incorporar navegación entre secciones.
- Crear las pantallas iniciales de Dashboard, Proyectos, Tareas y Configuración.
- Implementar diseño responsive.
- Incorporar tema oscuro y tema claro.
- Persistir la preferencia de apariencia.

**Entregables:**

- Interfaz navegable.
- Diseño para escritorio.
- Diseño para tablet y Android.
- Navegación funcional.
- Selector de tema.

**Criterios de aceptación:**

- Todas las secciones son accesibles.
- La interfaz se adapta a distintos tamaños de pantalla.
- La navegación funciona correctamente.
- El tema elegido persiste al recargar.

### Etapa 2 — Supabase y autenticación

**Objetivo:** conectar la aplicación con el backend y asegurar el acceso.

Tareas:

- Crear y configurar el proyecto Supabase.
- Configurar variables de entorno.
- Instalar y configurar el cliente Supabase.
- Implementar inicio de sesión.
- Implementar cierre de sesión.
- Proteger las rutas privadas.
- Configurar el esquema inicial de base de datos.
- Crear las tablas `projects`, `tasks` y `activity_logs`.
- Configurar claves foráneas, restricciones e índices.
- Implementar políticas RLS.
- Verificar aislamiento de datos entre usuarios.

**Entregables:**

- Aplicación conectada a Supabase.
- Autenticación funcional.
- Base de datos configurada.
- Seguridad de acceso implementada.

**Criterios de aceptación:**

- Un usuario puede iniciar y cerrar sesión.
- Las rutas privadas requieren autenticación.
- Un usuario no puede consultar ni modificar datos de otro.
- Las restricciones de base de datos funcionan correctamente.
- No se expone ninguna clave secreta en el frontend.

### Etapa 3 — Gestión de proyectos

**Objetivo:** implementar completamente el módulo de proyectos.

Tareas:

- Crear proyectos.
- Listar proyectos.
- Consultar detalles.
- Editar proyectos.
- Eliminar proyectos.
- Implementar categorías, estados y prioridades.
- Implementar fechas.
- Incorporar tarjetas de proyectos.
- Implementar filtros combinables.
- Mostrar estadísticas y progreso.
- Implementar modo consulta para proyectos finalizados.
- Registrar actividades en el historial.

**Entregables:**

- Módulo de proyectos funcional.
- Formularios de alta y edición.
- Listado y detalle.
- Filtros.
- Estadísticas iniciales.

**Criterios de aceptación:**

- Las operaciones CRUD funcionan correctamente.
- Los filtros combinables devuelven resultados correctos.
- Los proyectos finalizados no pueden editarse hasta reactivarse.
- El progreso se calcula correctamente.
- La eliminación respeta las reglas de integridad.

### Etapa 4 — Gestión de tareas

**Objetivo:** implementar el módulo completo de tareas.

Tareas:

- Crear tareas.
- Listar tareas.
- Consultar y editar tareas.
- Eliminar tareas.
- Asociar cada tarea a un proyecto.
- Implementar estados y prioridades.
- Implementar fechas y validaciones.
- Calcular vencimientos.
- Implementar vista de lista.
- Implementar vista Kanban.
- Incorporar arrastrar y soltar.
- Incorporar controles alternativos para dispositivos táctiles.
- Implementar filtros y ordenamiento.
- Actualizar progreso de proyectos.
- Registrar actividades.

**Entregables:**

- Módulo de tareas funcional.
- Vista de lista.
- Vista Kanban.
- Formularios.
- Filtros y ordenamiento.
- Detección de vencimientos.

**Criterios de aceptación:**

- Las tareas siempre pertenecen a un proyecto.
- Las validaciones de fechas funcionan.
- Los cambios de estado se guardan correctamente.
- El Kanban actualiza los estados.
- Las tareas vencidas se identifican correctamente.
- El progreso del proyecto se actualiza al completar o reabrir tareas.
- La eliminación conserva el evento correspondiente en el historial.

### Etapa 5 — Dashboard e historial completo

**Objetivo:** integrar la información de proyectos y tareas en una vista general.

Tareas:

- Mostrar indicadores generales.
- Mostrar tareas vencidas.
- Mostrar próximos vencimientos.
- Mostrar progreso por proyecto.
- Mostrar actividad reciente.
- Incorporar acciones rápidas.
- Implementar navegación desde indicadores hacia vistas filtradas.
- Verificar actualización de los datos.

**Entregables:**

- Dashboard completo.
- Historial de actividad integrado.
- Acciones rápidas funcionales.

**Criterios de aceptación:**

- Los indicadores coinciden con los datos reales.
- Los vencimientos se calculan correctamente.
- El progreso coincide con las tareas.
- Los indicadores permiten acceder a los listados correspondientes.
- El historial muestra los eventos definidos.

### Etapa 6 — Pruebas y estabilización

**Objetivo:** verificar la calidad y confiabilidad del MVP.

Tareas:

- Ejecutar pruebas unitarias.
- Ejecutar pruebas de integración.
- Probar autenticación y permisos.
- Probar operaciones CRUD.
- Probar validaciones.
- Probar filtros y ordenamiento.
- Probar Kanban.
- Probar diseño responsive.
- Corregir errores.
- Revisar accesibilidad básica.
- Revisar rendimiento.
- Verificar que no existan secretos en el repositorio.

**Entregables:**

- Aplicación estabilizada.
- Pruebas automatizadas.
- Registro de errores corregidos.
- Versión candidata para publicación.

**Criterios de aceptación:**

- No existen errores críticos conocidos.
- Las funciones principales superan las pruebas.
- Las políticas RLS están verificadas.
- La aplicación funciona en escritorio y Android.
- El proceso de compilación finaliza correctamente.

### Etapa 7 — Publicación y PWA

**Objetivo:** publicar la aplicación y permitir su instalación en Android.

Tareas:

- Configurar GitHub Pages.
- Configurar `base` de Vite.
- Configurar HashRouter.
- Crear workflow de GitHub Actions.
- Configurar variables públicas necesarias para Supabase.
- Configurar manifest de PWA.
- Incorporar iconos.
- Configurar caché de recursos estáticos.
- Verificar instalación en Android.
- Realizar pruebas de producción.

**Entregables:**

- Aplicación publicada.
- Despliegue automático.
- PWA instalable.
- Documentación de publicación.

**Criterios de aceptación:**

- La URL publicada funciona correctamente.
- El inicio de sesión funciona en producción.
- Las rutas funcionan con GitHub Pages.
- La aplicación puede instalarse en Android.
- Los recursos estáticos se cargan correctamente.
- No se almacenan datos sensibles en la caché.

La publicación estará condicionada a verificar que el plan de GitHub permita utilizar Pages con el repositorio privado.

### Etapa 8 — Cierre del MVP

**Objetivo:** consolidar la primera versión estable.

Tareas:

- Revisar los criterios de aceptación funcionales.
- Revisar la documentación.
- Verificar la configuración de producción.
- Documentar la instalación y configuración local.
- Documentar la configuración de Supabase.
- Definir el procedimiento de respaldo y restauración.
- Realizar una exportación de prueba.
- Verificar el procedimiento de recuperación.
- Crear una versión etiquetada del MVP.

**Entregables:**

- MVP terminado.
- Documentación actualizada.
- Procedimiento de respaldo.
- Versión estable identificada.

**Criterios de aceptación:**

- Todas las funcionalidades aprobadas están implementadas.
- La aplicación está publicada y operativa.
- El procedimiento de respaldo está documentado y probado.
- No existen errores críticos pendientes.

## 4. Funcionalidades futuras

Las siguientes funcionalidades se evaluarán después de completar el MVP:

### Gestión avanzada

- Subproyectos.
- Subtareas.
- Categorías personalizadas.
- Dependencias entre tareas.
- Etiquetas.
- Vistas y filtros personalizados.

### Organización académica

- Carreras.
- Materias.
- Bibliografía.
- Apuntes.
- Seguimiento de exámenes.
- Técnicas de estudio.

### Gestión comercial

- Clientes.
- Ventas.
- Productos y servicios.
- Seguimiento de oportunidades.
- Indicadores comerciales.

### Automatización e inteligencia artificial

- Asistente de IA.
- Automatización de tareas.
- Generación de resúmenes.
- Análisis de productividad.
- Integraciones externas.

### Funciones adicionales

- Calendario.
- Notificaciones push.
- Recordatorios por correo.
- Sincronización offline.
- Reportes avanzados.

Estas funcionalidades no deberán desarrollarse durante el MVP.

## 5. Reglas de ejecución del roadmap

1. Las etapas se ejecutarán en el orden establecido.
2. Cada etapa tendrá una revisión antes de avanzar.
3. No se permitirá implementar etapas posteriores sin validar las anteriores, salvo autorización expresa.
4. Los cambios de arquitectura deberán documentarse y aprobarse.
5. No se agregarán funcionalidades fuera del alcance aprobado.
6. Se mantendrá el código organizado y tipado.
7. Se utilizarán commits para identificar avances y versiones.
8. Las pruebas deberán ejecutarse antes de considerar terminada una etapa.
9. Los errores encontrados deberán corregirse antes de avanzar cuando afecten funcionalidades existentes.
10. La documentación deberá actualizarse cuando cambie una decisión técnica o funcional.

## 6. Definición de finalización del proyecto

Gestor Integral MVP se considerará terminado cuando:

- Todas las etapas hayan sido completadas y aprobadas.
- Se cumplan los criterios de aceptación de arquitectura y funcionalidades.
- La aplicación esté publicada.
- La PWA pueda instalarse en Android.
- La seguridad de los datos esté verificada.
- Exista documentación suficiente para mantener y ampliar el sistema.

---

**Fin del documento.**