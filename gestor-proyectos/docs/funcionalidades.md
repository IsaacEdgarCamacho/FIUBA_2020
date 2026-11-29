# Gestor Integral — Especificación funcional

**Documento:** `docs/funcionalidades.md`  
**Versión:** 1.0  
**Estado:** Borrador para aprobación  
**Proyecto:** Gestor Integral

---

## 1. Objetivo

Definir el comportamiento funcional de Gestor Integral para el MVP.

La aplicación permitirá administrar proyectos de distintas áreas y realizar el seguimiento de sus tareas, fechas, prioridades, estados y progreso desde una interfaz centralizada.

El sistema deberá funcionar correctamente en computadoras, tablets y celulares Android.

## 2. Alcance del MVP

El MVP estará compuesto por cuatro secciones de navegación:

1. Dashboard.
2. Proyectos.
3. Tareas.
4. Configuración.

Los módulos especializados académicos, comerciales y personales quedan fuera de esta primera versión.

## 3. Autenticación y acceso

### 3.1 Inicio de sesión

- Acceso mediante correo electrónico y contraseña.
- Utilización de Supabase Auth.
- Las secciones privadas requieren autenticación.
- Si un usuario no autenticado intenta acceder a una sección privada, deberá ser redirigido al inicio de sesión.
- Al cerrar sesión, se deberá invalidar la sesión local y regresar a la pantalla de acceso.

### 3.2 Registro de usuarios

- No habrá registro público.
- Los usuarios nuevos serán incorporados mediante invitaciones o administración segura de Supabase.
- Cada usuario accederá exclusivamente a sus propios proyectos, tareas e historial.

### 3.3 Protección de rutas

Las pantallas privadas no podrán visualizarse sin una sesión válida.

## 4. Dashboard

El Dashboard será la pantalla principal y ofrecerá una visión general de la actividad del usuario.

### 4.1 Resumen general

Mostrar indicadores de:

- Cantidad de proyectos activos.
- Cantidad de proyectos finalizados.
- Cantidad de tareas pendientes.
- Cantidad de tareas en progreso.
- Cantidad de tareas completadas.
- Cantidad de tareas vencidas.

Los indicadores deberán actualizarse cuando se creen, modifiquen, eliminen o completen proyectos y tareas.

### 4.2 Tareas vencidas

Mostrar las tareas cuyo vencimiento sea anterior a la fecha actual y que no estén completadas.

Cada elemento deberá permitir acceder a la tarea o al proyecto correspondiente.

### 4.3 Próximos vencimientos

Mostrar las tareas con vencimiento dentro de los próximos siete días.

Se deberá mostrar:

- Nombre de la tarea.
- Proyecto al que pertenece.
- Fecha de vencimiento.
- Prioridad.
- Estado.

El período inicial será de siete días. La posibilidad de modificarlo se reserva para una evolución futura.

### 4.4 Progreso por proyecto

Mostrar el progreso porcentual de cada proyecto.

El cálculo será:

`Tareas completadas / Total de tareas × 100`

Si un proyecto no tiene tareas, su progreso será 0 %.

### 4.5 Actividad reciente

Mostrar los eventos recientes registrados en el sistema, incluyendo:

- Creación y modificación de proyectos.
- Cambios de estado o prioridad de proyectos.
- Creación y modificación de tareas.
- Cambios de estado de tareas.
- Eliminación de tareas.
- Finalización de proyectos.

### 4.6 Acciones rápidas

El Dashboard deberá incluir:

- Nuevo proyecto.
- Nueva tarea.

La creación de una tarea requerirá seleccionar obligatoriamente un proyecto.

### 4.7 Indicadores interactivos

Los indicadores deberán permitir acceder a las vistas correspondientes con los filtros aplicados.

Por ejemplo, seleccionar tareas vencidas deberá abrir la sección de tareas mostrando únicamente las vencidas.

## 5. Gestión de proyectos

### 5.1 Listado de proyectos

La pantalla principal de proyectos mostrará tarjetas individuales.

Cada tarjeta deberá incluir:

- Nombre del proyecto.
- Categoría.
- Estado.
- Prioridad.
- Porcentaje de progreso.
- Cantidad de tareas completadas y totales.
- Fecha de finalización, cuando corresponda.

Seleccionar una tarjeta abrirá el detalle del proyecto.

### 5.2 Categorías

Las categorías disponibles serán fijas:

- Académico.
- Tecnológico.
- Negocio.
- Personal.

La posibilidad de crear categorías personalizadas queda fuera del MVP.

### 5.3 Estados

Los estados disponibles serán:

- Pendiente.
- Activo.
- Pausado.
- Finalizado.

### 5.4 Prioridades

Las prioridades disponibles serán:

- Baja.
- Media.
- Alta.

### 5.5 Crear proyecto

El formulario deberá permitir ingresar:

- Nombre (obligatorio).
- Descripción (opcional).
- Categoría (obligatoria).
- Prioridad (obligatoria).
- Estado inicial (obligatorio).
- Fecha de inicio (opcional).
- Fecha de finalización prevista (opcional).

Al guardar, el proyecto deberá aparecer en el listado y quedar asociado al usuario autenticado.

### 5.6 Editar proyecto

Se podrán modificar los campos del proyecto.

Los cambios deberán reflejarse en el Dashboard, el listado y el detalle.

Los proyectos finalizados estarán en modo consulta. Para modificarlos será necesario reactivarlos previamente.

### 5.7 Eliminar proyecto

La eliminación deberá solicitar confirmación.

Antes de eliminar, se deberá informar que también se eliminarán las tareas y el historial de actividad asociados.

La operación deberá ejecutarse de forma atómica, evitando eliminaciones parciales.

### 5.8 Filtros

El listado deberá permitir combinar:

- Búsqueda por nombre.
- Categoría.
- Estado.
- Prioridad.

Los filtros deberán poder utilizarse simultáneamente y limpiarse para volver al listado completo.

### 5.9 Detalle del proyecto

La ficha individual deberá contener:

**Información general**
- Nombre.
- Descripción.
- Categoría.
- Estado.
- Prioridad.
- Fechas.

**Tareas**
- Listado de tareas asociadas.
- Acceso al detalle o edición de cada tarea, cuando corresponda.
- Acción para crear una nueva tarea dentro del proyecto.

**Progreso**
- Porcentaje de avance.
- Cantidad de tareas completadas.
- Cantidad de tareas pendientes.
- Cantidad de tareas en progreso.

**Historial**
- Eventos relacionados con el proyecto.
- Fecha y hora de cada evento.
- Descripción de la actividad.

## 6. Gestión de tareas

### 6.1 Organización

Toda tarea deberá pertenecer obligatoriamente a un proyecto.

No se permitirán tareas independientes.

Una tarea y su proyecto deberán pertenecer al mismo usuario.

### 6.2 Campos de una tarea

Cada tarea tendrá:

- Título (obligatorio).
- Descripción (opcional).
- Proyecto (obligatorio).
- Prioridad.
- Estado.
- Fecha de inicio (opcional).
- Fecha de vencimiento (opcional).
- Fecha de finalización efectiva (automática al completar).

### 6.3 Estados

- Pendiente.
- En progreso.
- Completada.

### 6.4 Prioridades

- Baja.
- Media.
- Alta.

### 6.5 Crear tarea

Se podrá crear una tarea desde:

- La sección general de tareas.
- El detalle de un proyecto.
- La acción rápida del Dashboard.

El formulario deberá solicitar título y proyecto como mínimo.

El proyecto podrá seleccionarse desde un listado de proyectos disponibles.

### 6.6 Validaciones de fechas

- Las fechas de inicio y vencimiento serán opcionales.
- Si ambas están definidas, la fecha de vencimiento no podrá ser anterior a la fecha de inicio.
- Las fechas deberán mostrarse en formato DD/MM/AAAA.
- La aplicación utilizará la zona horaria `America/Argentina/Buenos_Aires`.

### 6.7 Completar y reabrir tareas

Al marcar una tarea como completada:

- El estado pasará a completada.
- Se registrará automáticamente `completed_at`.
- Se actualizará el progreso del proyecto.
- Se registrará el evento correspondiente en el historial.

Si se reabre una tarea:

- Se quitará el estado completado.
- Se limpiará `completed_at`.
- Se actualizará el progreso.
- Se registrará el cambio en el historial.

### 6.8 Vencimiento automático

Una tarea se considerará vencida cuando:

- Tenga fecha de vencimiento.
- Su fecha de vencimiento sea anterior a la fecha actual.
- No esté completada.

La condición de vencida será calculada automáticamente.

No constituirá un estado independiente y no modificará automáticamente el estado ni la prioridad de la tarea.

Las tareas vencidas deberán destacarse visualmente.

### 6.9 Listado general

La sección de tareas mostrará las tareas de todos los proyectos del usuario.

Deberá permitir:

- Consultar información de cada tarea.
- Crear tareas.
- Editar tareas.
- Cambiar su estado.
- Eliminar tareas con confirmación.
- Acceder al proyecto correspondiente.

### 6.10 Vista de lista

La vista de lista mostrará las tareas en formato tabular o listado organizado.

Deberá permitir identificar rápidamente:

- Título.
- Proyecto.
- Prioridad.
- Estado.
- Fecha de vencimiento.

También deberá permitir cambiar el estado de una tarea sin ingresar necesariamente a su detalle.

### 6.11 Vista Kanban

Se incluirá una vista Kanban con tres columnas:

1. Pendiente.
2. En progreso.
3. Completada.

Las tareas podrán desplazarse entre columnas mediante arrastrar y soltar.

Al cambiar una tarea de columna, se deberá actualizar su estado en la base de datos y registrar la actividad.

En dispositivos táctiles se deberán proporcionar controles alternativos para cambiar el estado sin depender exclusivamente del arrastre.

### 6.12 Filtros de tareas

Se podrán combinar los siguientes filtros:

- Proyecto.
- Categoría del proyecto.
- Estado de la tarea.
- Prioridad.
- Vencidas.

### 6.13 Ordenamiento

Las tareas podrán ordenarse por:

- Fecha de vencimiento.
- Prioridad.
- Fecha de creación.

### 6.14 Eliminación de tareas

La eliminación requerirá confirmación.

Se conservará un evento que indique que la tarea fue eliminada, pero no se conservará una copia completa de sus datos.

El evento deberá permanecer en el historial del proyecto.

## 7. Historial de actividad

El sistema registrará las operaciones relevantes sobre proyectos y tareas.

### 7.1 Eventos registrados

- Creación de proyecto.
- Modificación de proyecto.
- Cambio de estado de proyecto.
- Cambio de prioridad de proyecto.
- Finalización de proyecto.
- Creación de tarea.
- Modificación de tarea.
- Cambio de estado de tarea.
- Cambio de prioridad de tarea.
- Eliminación de tarea.

### 7.2 Visualización

El historial estará disponible:

- En el Dashboard, como actividad reciente.
- En el detalle de cada proyecto, como historial específico.

Cada evento mostrará fecha, hora y descripción.

### 7.3 Eliminaciones

Cuando se elimine una tarea, el evento de eliminación permanecerá asociado al proyecto, aunque ya no exista la tarea.

Cuando se elimine un proyecto, se eliminarán también sus tareas y su historial.

El historial es un registro funcional de actividad, no un sistema de auditoría legal ni un mecanismo de recuperación de versiones.

## 8. Configuración

La sección de configuración incluirá las opciones básicas del usuario.

### 8.1 Apariencia

Se podrá elegir entre:

- Tema oscuro.
- Tema claro.

El tema oscuro será el predeterminado.

La preferencia elegida deberá persistir al cerrar y volver a abrir la aplicación.

### 8.2 Cuenta

Se mostrará la información básica de la cuenta autenticada, como el correo electrónico.

Se incluirá la opción de cerrar sesión.

La gestión avanzada del perfil y otras preferencias quedan fuera del MVP.

## 9. Diseño y experiencia de usuario

### 9.1 Navegación

La navegación principal tendrá:

- Dashboard.
- Proyectos.
- Tareas.
- Configuración.

### 9.2 Escritorio

- Barra lateral izquierda.
- Posibilidad de contraer la barra lateral.
- Área principal de contenido.
- Diseño adaptado a pantallas amplias.

### 9.3 Tablets y Android

- Interfaz responsive.
- Elementos táctiles de tamaño adecuado.
- Formularios adaptados a pantallas pequeñas.
- Navegación accesible.
- Alternativas táctiles para las acciones de Kanban.

### 9.4 Idioma y fechas

- Idioma: español.
- Formato de fechas: DD/MM/AAAA.
- Zona horaria: `America/Argentina/Buenos_Aires`.

## 10. Estados de interfaz y manejo de errores

Todas las pantallas que consulten información deberán contemplar:

### 10.1 Carga

Mostrar un indicador mientras se recuperan datos.

### 10.2 Listados vacíos

Mostrar un mensaje claro cuando no existan proyectos o tareas.

Se deberán ofrecer acciones para crear el primer elemento cuando corresponda.

### 10.3 Errores

Mostrar mensajes comprensibles cuando:

- No se pueda conectar con Supabase.
- Falle una operación de guardado.
- Falle una eliminación.
- Se produzca un error de autenticación.
- Los datos ingresados no superen las validaciones.

### 10.4 Confirmaciones

Solicitar confirmación antes de eliminar proyectos o tareas.

No se deberán mostrar mensajes de éxito si la operación no fue confirmada por el backend.

## 11. Seguridad funcional

- Cada usuario verá únicamente sus propios datos.
- Las operaciones deberán respetar las políticas RLS.
- La propiedad de proyectos y tareas se verificará en el backend.
- No se permitirá acceder a tareas de proyectos pertenecientes a otro usuario.
- Las operaciones sensibles deberán validarse también en la base de datos.
- La clave `service_role` de Supabase nunca deberá incluirse en el frontend.

## 12. Funcionalidades expresamente excluidas del MVP

No deberán implementarse en esta primera versión:

- Subproyectos.
- Subtareas.
- Categorías personalizadas.
- Calendario avanzado.
- Notificaciones push.
- Notificaciones por correo.
- Recordatorios programados.
- Funcionamiento offline completo.
- Sincronización offline.
- Módulos académicos especializados.
- Módulos comerciales especializados.
- Gestión de materias y carreras.
- Biblioteca de apuntes y bibliografía.
- Inteligencia artificial.
- Automatizaciones avanzadas.
- Reportes avanzados.

Estas funcionalidades podrán incorporarse en futuras versiones sin alterar los principios de la arquitectura aprobada.

## 13. Criterios generales de aceptación

El MVP se considerará funcionalmente aceptable cuando:

1. Un usuario pueda iniciar y cerrar sesión.
2. Un usuario pueda crear, consultar, editar y eliminar proyectos.
3. Los proyectos puedan clasificarse por categoría, estado y prioridad.
4. Un proyecto pueda contener múltiples tareas.
5. Un usuario pueda crear, consultar, editar y eliminar tareas.
6. Las tareas puedan cambiar de estado desde la lista y Kanban.
7. Las tareas vencidas se identifiquen correctamente.
8. El progreso de cada proyecto se calcule correctamente.
9. El Dashboard muestre información actualizada.
10. El historial registre las actividades definidas.
11. Los proyectos finalizados sean de solo consulta hasta su reactivación.
12. La eliminación de un proyecto elimine sus tareas e historial de manera consistente.
13. Los filtros y ordenamientos funcionen correctamente.
14. La aplicación funcione en escritorio, tablet y Android.
15. El tema elegido persista entre sesiones.
16. Las políticas de seguridad impidan acceder a datos de otros usuarios.

---

**Fin del documento.**