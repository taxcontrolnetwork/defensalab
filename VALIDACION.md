# Comprobación de entrega

Versión 1.0 · 21 de noviembre de 2026.

## Resultado

La versión anterior registró 20 pruebas automáticas aprobadas, sin fallos. En esta revisión se añadieron pruebas para el catálogo académico y el almacenamiento independiente; no se pudo volver a ejecutar la suite porque Node.js no está instalado en este entorno.

Las pruebas verifican el catálogo de 12 ejercicios, 6 lenguajes, 36 preguntas y 90 pasos; las líneas de código de las trazas; la conservación de instantáneas anteriores; los resultados preparados; la corrección de respuestas; la finalización sin duplicados; el progreso por lenguaje; notas y guardados; respaldos válidos y dañados; y el tratamiento seguro de datos importados.

Se contrastaron las salidas de los ejemplos preparados de JavaScript, Python y SQL con sus motores reales durante la revisión. C++, Java y TypeScript recibieron revisión conceptual de código, trazas y respuestas. Esto no incorpora compiladores ni ejecución de código a la aplicación.

## Pruebas en navegador

- Servidor local: respuesta HTTP 200; tipografía Inter local cargada.
- Catálogo: búsqueda sin depender de tildes, filtro por lenguaje y lista de guardados. Filtrar los guardados mantiene esa selección.
- Defensa Python completa: respuesta incorrecta con explicación, corrección posterior, avance por los 10 pasos, 3 respuestas correctas y finalización registrada.
- Conservación de respuestas, nota y dos guardados después de recargar la página.
- Progreso: una defensa completada, 3 respuestas correctas y 33 % del catálogo Python tras esa práctica de prueba.
- Descarga de respaldo comprobada: contenía la defensa completada, dos guardados y una nota.
- Restauración desde el contenido de un respaldo: archivo válido aceptado; contenido JSON dañado rechazado sin reemplazar el estado.
- Tema claro y oscuro; ajuste de texto al 110 %; modo concentración; inicio, pausa y reinicio del temporizador.
- Escritorio de 1440 px y móvil de 390 px. En móvil se comprobó menú, navegación, un ejercicio y avance de su traza. No hubo desbordamiento horizontal de la página. Respuestas y explicaciones usan 16 px en la configuración predeterminada.
- Sin errores ni avisos en la consola del navegador al finalizar la revisión.

## Alcance de la comprobación

La selección de archivos para importar no pudo automatizarse por una interrupción de la herramienta. La misma validación y restauración se comprobó mediante la alternativa «Pegar el contenido de un respaldo» y las pruebas automáticas.

El navegador de revisión permite HTTP/HTTPS y bloquea las direcciones file://. Por eso la comprobación visual se realizó con el servidor local; la apertura directa de index.html queda disponible como alternativa según el navegador. El proyecto usa scripts clásicos y recursos relativos para permitirla.

No se ha medido una sesión humana de 4–5 horas ni se garantiza ausencia de cansancio. El diseño ofrece fondo sin cuadrícula, Inter incluida, explicaciones con interlineado amplio, ancho de lectura limitado, temas y tamaño ajustables, foco visible y respeto por la preferencia de movimiento reducido. Las combinaciones principales de texto y fondo se revisaron para contraste; esto no constituye una auditoría completa de accesibilidad.

Esta entrega es una versión independiente basada en la referencia pública. No se recibió el código fuente original de Lovable y no se modificó su sitio publicado. El progreso y los espacios se guardan localmente; el tutor de IA es opcional, requiere una clave de Gemini en el servidor y no ejecuta código subido.

## Repetir las pruebas

Con Node.js 18 o superior, desde la carpeta DefensaLab:

```text
node --test tests/*.test.cjs
```

Para abrir la vista local, usa INICIAR.bat o ejecuta `node server.cjs` y visita la dirección indicada.

## Comprobaciones de esta revisión visual

- En el navegador integrado se confirmó que Inter se carga desde el archivo local; el texto de instrucciones, respuestas y explicaciones queda en 16 px y los controles en 14 px.
- Se recorrieron las 12 defensas: 6 lenguajes, 36 preguntas y 90 pasos con líneas de código válidas. Las respuestas y la restauración de progreso se comprobaron con el motor incluido.
- Las 36 preguntas cuentan con una pista de memoria propia. El botón «Pista» empieza con el recordatorio oculto, funciona desde el teclado y vuelve a ocultarlo al cambiar de pregunta; ninguna pista repite literalmente la opción correcta. El texto se escapa antes de mostrarse.
- Una respuesta incorrecta mostró su explicación y el posible error de razonamiento; el tema oscuro cambió fondo y texto correctamente.
- En el ejercicio SQL, la página no tuvo desbordamiento horizontal a 390 ni a 765 px; el código largo permaneció dentro de su panel. El CSS incluye soporte para `prefers-reduced-motion`.
- La suite de Node.js no se pudo repetir en este entorno porque Node.js no está instalado. La ejecución manual del navegador mostró avisos no bloqueantes del preload de la fuente al abrir directamente con `file://`; Inter sí llegó al estado `loaded`.

## Comprobaciones de espacios de aprendizaje

- En el navegador se completó el flujo de búsqueda de carrera sin depender de tildes, selección de semestre y nivel, visualización de los cinco apartados de orientación y creación de dos espacios.
- Se respondió una pregunta y se guardó una nota en un espacio; al cambiar de espacio no apareció ese avance y al volver se restauraron la respuesta y la nota.
- Se editó el semestre del espacio y se comprobó que las respuestas y la nota permanecieran guardadas.
- Se verificó que el espacio de práctica general conserva su propia ruta, y que la lista y el selector lateral permiten cambiar de espacio.
- El formulario de carrera no presentó desbordamiento horizontal en anchos de 390, 765 y 1440 px; reducir la duración también ajustó el semestre para mantenerlo dentro del nuevo límite.
- Se añadieron pruebas automáticas de 17 carreras, diez etapas, guía personalizada, serialización, progreso separado y rechazo de espacios inválidos; están pendientes de ejecución con Node.js 18 o superior.
- Los espacios se guardan en el almacenamiento local del navegador. La copia de respaldo de progreso existente no exporta las configuraciones de los espacios.

## Integración del tutor de IA

- Se añadió la vista «Tutor IA», accesible desde la navegación, el inicio y cada ejercicio; el ejercicio activo y el espacio de aprendizaje se pueden enviar como contexto.
- El navegador se comunica solo con el endpoint local `/api/assistant`. La clave permanece en el entorno del servidor, y el endpoint aplica validación de tamaño, historial, límite de solicitudes y tiempo máximo de espera.
- El servidor solicita a Gemini una interacción sin almacenamiento de conversación (`store: false`) y no habilita herramientas de ejecución de código.
- Pendiente de ejecutar la suite ampliada y de probar una respuesta real: Node.js y una API key no estaban disponibles en este entorno. La interfaz indica que la función requiere conexión, clave y configuración del servidor.
- Para publicar el tutor en Lovable o en un hosting estático se necesita un backend/función de servidor con la clave guardada como secreto; no se debe poner en el código público.
