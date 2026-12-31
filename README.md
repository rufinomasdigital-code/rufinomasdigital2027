# Rufino Más Digital 2027

App web instalable (PWA) de la jornada tarde, Sede A, del Colegio Rufino José Cuervo I.E.D.

Dirección: https://rufinomasdigital-code.github.io/rufinomasdigital2027/

## Cómo se actualiza

**Novedades del día:** no hay que tocar este repositorio. La app lee la pestaña **Próximo** de la hoja de horarios que el colegio publica en la web, al abrirse y cada 5 minutos. Compara cada clase con el horario general y resalta lo que cambia.

Para que se lea bien, la pestaña debe conservar:

- La fecha en la primera celda, por ejemplo `20/01/2027` o `miércoles 20 de enero`.
- La fila de horas (`12:30 - 13:25`, `13:25 - 14:20`…) desde la columna C.
- El número del curso en la columna B.
- Cada clase en tres líneas: asignatura, docente y salón. Lo que se escriba después del salón aparece como indicación.

Google puede tardar unos minutos en publicar los cambios de la hoja.

**Horario general:** la app usa las pestañas publicadas **Cursos Días N** y **Profes N** con el número más alto. Al publicar un horario nuevo (por ejemplo, `Cursos Días 9` y `Profes 9`), la app lo toma sola.

**Directores de curso:** se editan en `horario.json`, sección `directores`. Ese archivo también guarda la copia del horario que se usa si nunca ha habido conexión con la hoja.

**Actividades y recursos:** los enlaces de cada docente están en `actividades.json`. Para agregar o cambiar uno, se escribe su dirección en `enlace`. Las asignaturas y los cursos salen solos del horario, así que el nombre debe estar igual que en la hoja.

**Calendario:** la app muestra el calendario de Google «CRONOGRAMA RUFINO sede A JT», que debe ser público. Los eventos se cambian en Google Calendar.

**Enlaces y colores de asignaturas:** están al comienzo de `app.js`. Los colores de la página están al comienzo de `estilos.css`.

Al cambiar archivos de la app, sube el número de `VERSION` en `sw.js`.

## Privacidad

Este repositorio es **público**. Nunca subas nombres de estudiantes, asistencia, notas, teléfonos personales ni fotografías de menores. Esa información necesita un sistema con acceso por cuenta.
