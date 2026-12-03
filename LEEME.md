# DefensaLab

Una web educativa para entender un programa, recorrer sus variables y practicar cómo defender una respuesta.

## Abrir la web

1. Extrae el ZIP completo en una carpeta.
2. Abre `index.html` con tu navegador para usar los ejercicios sin conexión.
3. Para usar el tutor de IA, necesitas Node.js 18 o superior, conexión a internet y una API key de Gemini configurada en el servidor. Consulta «Activar el tutor de IA».
4. `INICIAR.bat` abre el servidor local si Node.js está instalado; sin Node.js, solo abre la versión sin el tutor.

Los ejercicios preparados no necesitan una cuenta ni conexión a internet. El tutor sí envía la pregunta a Google Gemini. Cuando uses el servidor, mantén abierta su ventana; para detenerlo, pulsa Ctrl+C.

## Qué puedes hacer

- Explorar 12 ejercicios de Python, C++, JavaScript, Java, SQL y TypeScript.
- Seguir recorridos preparados paso a paso y observar los cambios de las variables y la salida.
- Responder preguntas de defensa, abrir una pista de memoria específica sin revelar la respuesta y revisar la explicación del error de razonamiento.
- Guardar ejercicios y notas, consultar el progreso y ajustar la lectura y el tema claro u oscuro.
- Crear varios espacios de aprendizaje por carrera, semestre y nivel inicial; buscar carreras, consultar una guía académica orientativa y cambiar o editar espacios sin mezclar su progreso.
- Recibir recomendaciones de ejercicios según los lenguajes disponibles y el nivel elegido. El catálogo completo sigue disponible; el semestre no asigna automáticamente la dificultad.
- Preguntar al tutor de IA sobre programación, algoritmos y defensa de código. Puede recibir el contexto del ejercicio y del espacio activo, analizar código pegado y crear cuestionarios de defensa; requiere configurar una API key de Gemini.

Los recorridos y las respuestas de los ejercicios están preparados de antemano. El tutor de IA es opcional: no responde hasta configurar Gemini. No compila ni ejecuta código que escribas o subas. Las etapas de SQL representan una explicación lógica de la consulta, no un plan físico de ejecución de una base de datos.

Las guías de carrera y semestre son orientativas: las materias, la duración de las carreras y los lenguajes cambian según la institución. El catálogo actual tiene ejercicios de nivel inicial e intermedio; si eliges avanzado, se recomiendan los ejercicios disponibles más cercanos. El nivel se puede cambiar de forma manual y no depende del semestre.

El fondo utiliza tonos fríos suaves, sin cuadrícula, y la tipografía Inter está incluida en el proyecto. Las instrucciones y las respuestas usan texto de 16 px con interlineado amplio; los párrafos de lectura tienen un ancho limitado y los controles conservan al menos 14 px. La web respeta la preferencia del dispositivo por reducir el movimiento. El diseño facilita una lectura tranquila, pero no garantiza que una sesión prolongada no produzca cansancio. Ajusta el tamaño del texto y haz pausas según tus necesidades.

## Guardar y recuperar tu avance

El navegador guarda el progreso, los favoritos, las notas y las preferencias en este dispositivo. No hay sincronización entre equipos ni cuentas.

Usa las opciones de exportar e importar progreso en Ajustes y respaldos para conservar una copia. También puedes abrir «Pegar el contenido de un respaldo», pegar el texto completo de tu archivo y pulsar «Restaurar este respaldo». El archivo exportado contiene tus notas: guárdalo en un lugar adecuado. Importar una copia sustituye el progreso local por el contenido del archivo.

Los espacios y sus configuraciones también se guardan en este navegador y reaparecen al volver a abrir DefensaLab desde la misma dirección. El respaldo de progreso existente incluye el avance del espacio activo, pero no las definiciones de los espacios; no borres los datos del navegador si necesitas conservar esas configuraciones.

Abrir la web con `index.html`, con `localhost:4173` o desde otra dirección crea espacios de almacenamiento distintos. El modo privado, borrar los datos del navegador o mover archivos puede afectar a los datos guardados. Exporta tu progreso antes de cambiar de forma de apertura.

## Activar el tutor de IA

El tutor usa Gemini 3.5 Flash-Lite por defecto mediante el servidor local. El proveedor puede cambiar cuotas, disponibilidad y precios; revisa las condiciones vigentes antes de usarlo. No se envía la API key al navegador ni se almacena en los archivos del proyecto.

1. Crea una API key en [Google AI Studio](https://aistudio.google.com/apikey). No la compartas por el chat, no la pongas en `js/app.js` y no la subas a GitHub. Si ya compartiste una clave, revócala y crea una nueva.
2. Instala Node.js 18 o superior si todavía no lo tienes.
3. Abre PowerShell en la carpeta `DefensaLab` y ejecuta el inicio seguro:

   ```powershell
   .\INICIAR-IA.ps1
   ```

   El script solicita la clave sin mostrarla y solo la mantiene en memoria mientras se ejecuta el servidor. No la escribas en el chat ni la guardes en el proyecto.
4. Abre `http://127.0.0.1:4173` y entra en «Tutor IA». La ventana de PowerShell debe permanecer abierta mientras lo usas. Al cerrar esa ventana, la variable de entorno también desaparece.
5. Si tu cuenta necesita otro modelo, puedes establecer `GEMINI_MODEL` antes de iniciar el servidor; por defecto se usa `gemini-3.5-flash-lite`.

El estado «Clave configurada; conexión pendiente de comprobar» solo confirma que el servidor tiene una clave; no verifica el acceso a Gemini. El servidor llama a la API Interactions de Gemini y registra duración, estado HTTP y categoría del error, sin guardar la clave, las cabeceras, las preguntas ni el código.

Las preguntas, el código pegado (hasta 4000 caracteres) y el contexto del ejercicio se envían a Google para generar cada respuesta. El historial se conserva solo en la memoria de la pestaña de DefensaLab y no se incluye en el respaldo de progreso. Las respuestas largas anteriores se acortan al continuar la conversación; en pantalla siguen completas. Puedes pegar código y pedir un cuestionario de cinco preguntas; el tutor espera tus respuestas antes de mostrar la corrección. `store:false` evita guardar la interacción para recuperarla mediante la API, pero no garantiza retención cero por parte del proveedor; revisa sus políticas. No escribas contraseñas ni datos privados. El tutor puede equivocarse y sus respuestas deben verificarse con el material de estudio. Si falta la clave, la interfaz muestra cómo activarla.

Para publicar el proyecto en Lovable o GitHub Pages más adelante, no basta con subir los archivos estáticos: hace falta desplegar un backend o una función de servidor y guardar la clave como secreto en ese entorno. No pongas la clave en el JavaScript del navegador ni en un repositorio público.

## Una demostración para el hackathon

1. Muestra el catálogo y elige un lenguaje.
2. Abre un ejercicio y lee su objetivo y su código.
3. Responde una pregunta; prueba también una respuesta incorrecta para mostrar el contraste y su explicación.
4. Avanza por las variables para justificar lo que sucede.
5. Completa la defensa y comprueba el progreso. Muestra también el tema oscuro y el ajuste de lectura.

## Cambiar el proyecto

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Estructura de entrada y archivos que carga la web. |
| `styles.css` | Colores, tipografía, tamaños, espacios y adaptación a pantallas. |
| `js/app.js` | Pantallas, botones y comportamiento de la interfaz. |
| `js/data.js` | Lenguajes, ejercicios, código, recorridos y preguntas. |
| `js/engine.js` | Corrección de respuestas, progreso y validación de copias de respaldo. |
| `js/academics.js` | Catálogo de carreras, lenguajes recomendados y orientación general por semestre. |
| `js/space-store.js` | Validación, serialización y almacenamiento local de espacios independientes. |
| `js/assistant-context.js` | Acota el historial del tutor sin alterar las respuestas que se muestran. |
| `server.cjs` | Servidor local y conexión protegida con Gemini. |
| `tests/` | Comprobaciones automáticas. |
| `assets/` | Tipografía y recursos incluidos. |

Para cambiar la apariencia, empieza por las variables de color de `styles.css`; allí están los valores de los temas claro y oscuro. Haz una copia de la carpeta antes de editar y comprueba ambos temas y una pantalla estrecha después de cada cambio. Para añadir un ejercicio, sigue la estructura de los existentes en `js/data.js` y revisa que cada paso coincida con su código.

Para ampliar el catálogo académico, edita `js/academics.js`. Las carreras y las etapas semestrales se mantienen separadas de la lógica de la aplicación; conserva la advertencia sobre variaciones entre instituciones. Los espacios guardan sus respuestas, notas y progreso por separado en el navegador.

Si tienes Node.js, puedes comprobar el proyecto desde una terminal abierta en esta carpeta:

```text
node --test tests/*.test.cjs
```

## Relación con Lovable y GitHub

Esta es una versión independiente nueva. Se tomó la web pública de DefensaLab como referencia, pero no se recibió su código fuente ni se conectó su repositorio de Lovable. Los archivos mencionados anteriormente en `/mnt/data`, incluida la posible carpeta DefensaLab y `medsafelatam-app.rar`, no estaban disponibles en este entorno de Windows.

El ZIP contiene una web en HTML, CSS y JavaScript. No es un reemplazo directo de los archivos de un proyecto React generado por Lovable. Puedes conservarlo como proyecto independiente en GitHub. Para trasladar sus mejoras a tu web original, comparte primero el ZIP original exportado o conecta su repositorio; así se pueden adaptar el fondo, la tipografía y las funciones a su estructura sin sobrescribir trabajo existente a ciegas.

Este proyecto se entrega para uso local y edición. No se ha publicado ni cambiado tu web de Lovable.
