/* Contenido original de DefensaLab. Las trazas son ejemplos preparados, no ejecución de código. */
globalThis.DefensaData = {
  languages: [
    { id: 'python', name: 'Python', short: 'Py', color: 'blue', description: 'Lee el flujo, sigue las referencias y explica cada decisión.' },
    { id: 'cpp', name: 'C++', short: 'C++', color: 'lavender', description: 'Razona sobre tipos, límites y paso de parámetros.' },
    { id: 'javascript', name: 'JavaScript', short: 'JS', color: 'yellow', description: 'Entiende comparaciones, arreglos y alcance de variables.' },
    { id: 'java', name: 'Java', short: 'Jv', color: 'rose', description: 'Recorre bucles y defiende sus condiciones de salida.' },
    { id: 'sql', name: 'SQL', short: 'SQL', color: 'mint', description: 'Distingue filas, grupos y filtros en una consulta.' },
    { id: 'typescript', name: 'TypeScript', short: 'TS', color: 'blue', description: 'Explica cómo los tipos ayudan a tomar decisiones.' }
  ],
  exercises: [
    {
      id: 'python-acumulador', language: 'python', title: 'Un acumulador con criterio', level: 'Inicial', category: 'Bucles y condiciones', duration: 8,
      description: 'Recorre una lista y descubre qué valores llegan al acumulador.',
      objective: 'Explicar por qué solo los números estrictamente positivos modifican el total.',
      code: 'numeros = [3, -1, 4, 0]\ntotal = 0\nfor numero in numeros:\n    if numero > 0:\n        total += numero\nprint(total)',
      steps: [
        { line: 1, variables: { numeros: [3, -1, 4, 0] }, output: '', explanation: 'La lista conserva los cuatro valores y su orden.' },
        { line: 2, variables: { numeros: [3, -1, 4, 0], total: 0 }, output: '', explanation: 'El acumulador empieza en cero, antes de recorrer la lista.' },
        { line: 3, variables: { numero: 3, total: 0 }, output: '', explanation: 'La primera iteración toma el valor 3.' },
        { line: 4, variables: { numero: 3, total: 0 }, output: '', explanation: '3 > 0 es verdadero, por lo que se entra al bloque.' },
        { line: 5, variables: { numero: 3, total: 3 }, output: '', explanation: 'Se suma 3 al total anterior: 0 + 3.' },
        { line: 4, variables: { numero: -1, total: 3 }, output: '', explanation: 'En la segunda iteración, -1 > 0 es falso. El total no cambia.' },
        { line: 4, variables: { numero: 4, total: 3 }, output: '', explanation: 'En la tercera iteración, 4 cumple la condición.' },
        { line: 5, variables: { numero: 4, total: 7 }, output: '', explanation: 'El acumulador pasa de 3 a 7.' },
        { line: 4, variables: { numero: 0, total: 7 }, output: '', explanation: 'Cero no es estrictamente mayor que cero. No se ejecuta la suma.' },
        { line: 6, variables: { numero: 0, total: 7 }, output: '7', explanation: 'El bucle terminó y se imprime el total una sola vez.' }
      ],
      questions: [
        { id: 'py-ac-q1', prompt: '¿Qué valor se imprime al terminar?', options: ['6', '7', '4'], answer: 1, explanation: 'Solo se suman 3 y 4: el resultado es 7.', misconception: 'Sumar valores que no cumplen la condición.', hint: 'Antes de sumar, revisa qué valores cumplen la condición y cuáles se quedan fuera.' },
        { id: 'py-ac-q2', prompt: '¿Qué sucede cuando numero vale 0?', options: ['Entra al bloque porque 0 es positivo.', 'El bucle se detiene.', 'La condición es falsa y total sigue en 7.'], answer: 2, explanation: 'El operador > excluye el valor del límite. El bucle continúa normalmente.', misconception: 'Confundir > con >= o una condición con una salida del bucle.', hint: 'El símbolo > compara con un límite, pero no lo incluye.' },
        { id: 'py-ac-q3', prompt: 'Si la lista estuviera vacía, ¿qué imprimiría este programa?', options: ['0', 'No imprimiría nada.', 'Ocurriría un error por no existir numero.'], answer: 0, explanation: 'El bucle no tendría iteraciones, pero total ya vale 0 y print(total) está fuera del bucle.', misconception: 'Suponer que un bucle siempre ejecuta al menos una iteración.', hint: 'Piensa cuántas veces corre el cuerpo y qué valor conserva el acumulador si no entra.' }
      ],
      takeaway: 'Antes de sumar, comprueba la condición. Sigue el acumulador también en las iteraciones que no lo modifican.'
    },
    {
      id: 'python-referencias', language: 'python', title: '¿Copia o la misma lista?', level: 'Intermedio', category: 'Referencias', duration: 10,
      description: 'Distingue una referencia compartida de una copia superficial.',
      objective: 'Justificar qué listas cambian después de append y de una asignación por índice.',
      code: 'numeros = [2, 4]\nalias = numeros\ncopia = numeros[:]\nalias.append(6)\ncopia[0] = 9\nprint(numeros)\nprint(copia)',
      steps: [
        { line: 1, variables: { numeros: [2, 4] }, output: '', explanation: 'Se crea una lista con dos enteros.' },
        { line: 2, variables: { numeros: [2, 4], alias: [2, 4] }, output: '', explanation: 'alias y numeros apuntan a la misma lista. La asignación no copia sus elementos.' },
        { line: 3, variables: { numeros: [2, 4], alias: [2, 4], copia: [2, 4] }, output: '', explanation: 'El corte [:] crea otra lista. En este ejemplo sus elementos son enteros inmutables.' },
        { line: 4, variables: { numeros: [2, 4, 6], alias: [2, 4, 6], copia: [2, 4] }, output: '', explanation: 'append modifica la lista compartida por numeros y alias.' },
        { line: 5, variables: { numeros: [2, 4, 6], alias: [2, 4, 6], copia: [9, 4] }, output: '', explanation: 'Solo cambia el primer elemento de la lista independiente copia.' },
        { line: 6, variables: { numeros: [2, 4, 6], alias: [2, 4, 6], copia: [9, 4] }, output: '[2, 4, 6]', explanation: 'Se imprime la lista original, que recibió el 6 a través de alias.' },
        { line: 7, variables: { numeros: [2, 4, 6], alias: [2, 4, 6], copia: [9, 4] }, output: '[2, 4, 6]\n[9, 4]', explanation: 'La segunda salida muestra la lista creada con el corte.' }
      ],
      questions: [
        { id: 'py-ref-q1', prompt: '¿Por qué numeros también contiene 6 después de alias.append(6)?', options: ['append busca todas las listas parecidas.', 'alias y numeros se refieren al mismo objeto.', 'Python copia automáticamente el cambio.'], answer: 1, explanation: 'Los dos nombres comparten la misma lista; no son dos listas sincronizadas.', misconception: 'Confundir igualdad de contenido con identidad de un objeto.', hint: 'Dos nombres pueden señalar el mismo objeto; no hacen falta dos listas sincronizadas.' },
        { id: 'py-ref-q2', prompt: '¿Cuál es el contenido final de copia?', options: ['[9, 4]', '[9, 4, 6]', '[2, 4]'], answer: 0, explanation: 'copia se creó antes del append en otra lista, y luego su índice 0 se cambió a 9.', misconception: 'Creer que una copia recibe las mutaciones posteriores del original.', hint: 'Compara el momento en que se creó copia con la modificación posterior de alias.' },
        { id: 'py-ref-q3', prompt: 'Si la lista contuviera otras listas, ¿qué garantizaría numeros[:]?', options: ['Una copia profunda de todos los objetos internos.', 'Que ninguna lista pueda modificarse.', 'Una lista exterior nueva; las listas interiores seguirían compartidas.'], answer: 2, explanation: 'El corte hace una copia superficial: copia referencias a los elementos, no todos los objetos recursivamente.', misconception: 'Generalizar una copia superficial como si fuera profunda.', hint: 'Distingue el contenedor exterior de los objetos que hay dentro: la copia puede ser poco profunda.' }
      ],
      takeaway: 'Dibuja los nombres y los objetos por separado. Una asignación comparte una lista; un corte crea una lista exterior nueva.'
    },
    {
      id: 'python-busqueda', language: 'python', title: 'La primera coincidencia', level: 'Inicial', category: 'Búsqueda', duration: 7,
      description: 'Sigue una búsqueda que se detiene en cuanto encuentra su objetivo.',
      objective: 'Explicar el valor centinela y el efecto de break ante valores repetidos.',
      code: 'datos = [8, 3, 8]\nobjetivo = 8\nposicion = -1\nfor indice, valor in enumerate(datos):\n    if valor == objetivo:\n        posicion = indice\n        break\nprint(posicion)',
      steps: [
        { line: 1, variables: { datos: [8, 3, 8] }, output: '', explanation: 'La lista contiene dos apariciones de 8, en los índices 0 y 2.' },
        { line: 2, variables: { datos: [8, 3, 8], objetivo: 8 }, output: '', explanation: 'Se define el valor que se buscará.' },
        { line: 3, variables: { objetivo: 8, posicion: -1 }, output: '', explanation: '-1 significa aquí «no encontrado»; no se usa para indexar la lista.' },
        { line: 4, variables: { indice: 0, valor: 8, posicion: -1 }, output: '', explanation: 'enumerate entrega primero el índice 0 y el valor 8.' },
        { line: 5, variables: { indice: 0, valor: 8, objetivo: 8, posicion: -1 }, output: '', explanation: 'La comparación es verdadera en la primera iteración.' },
        { line: 6, variables: { indice: 0, valor: 8, posicion: 0 }, output: '', explanation: 'Se guarda el índice de la coincidencia, no el valor encontrado.' },
        { line: 7, variables: { indice: 0, valor: 8, posicion: 0 }, output: '', explanation: 'break termina este bucle. No se visitan los índices 1 y 2.' },
        { line: 8, variables: { posicion: 0 }, output: '0', explanation: 'La primera coincidencia está en el índice 0.' }
      ],
      questions: [
        { id: 'py-bus-q1', prompt: '¿Por qué la salida es 0 y no 8?', options: ['Porque 8 equivale a cero en Python.', 'Porque se guarda el índice de la coincidencia.', 'Porque el bucle no empezó.'], answer: 1, explanation: 'posicion recibe indice. El primer elemento tiene índice 0 y valor 8.', misconception: 'Confundir un índice con el valor almacenado en él.', hint: 'Separa la posición donde aparece un elemento del dato que se guarda allí.' },
        { id: 'py-bus-q2', prompt: 'Si se quitara solo break, ¿qué salida habría con estos datos?', options: ['0', '-1', '2'], answer: 2, explanation: 'El bucle seguiría y la coincidencia del índice 2 reemplazaría la posición anterior.', misconception: 'Ignorar las asignaciones posteriores de un bucle.', hint: 'Sin break, la búsqueda sigue; mira qué coincidencia aparece después.' },
        { id: 'py-bus-q3', prompt: 'Con objetivo = 5, ¿qué valor se imprimiría?', options: ['-1', '5', '2'], answer: 0, explanation: 'Ningún elemento coincide; posicion conserva su valor inicial -1.', misconception: 'Suponer que una búsqueda siempre encuentra un resultado.', hint: 'Si ninguna comparación coincide, revisa qué variable mantiene su valor inicial.' }
      ],
      takeaway: 'Explica qué representa cada variable: valor, índice y centinela cumplen funciones distintas.'
    },
    {
      id: 'cpp-limites', language: 'cpp', title: 'El último índice válido', level: 'Inicial', category: 'Arreglos y límites', duration: 9,
      description: 'Revisa el límite de un bucle antes de acceder a un arreglo.',
      objective: 'Defender la condición i < 3 y reconocer por qué i == 3 no es un índice válido.',
      code: '#include <iostream>\nint main() {\n    int valores[3] = {2, 5, 1};\n    int total = 0;\n    for (int i = 0; i < 3; ++i) {\n        total += valores[i];\n    }\n    std::cout << total;\n}',
      steps: [
        { line: 3, variables: { valores: [2, 5, 1] }, output: '', explanation: 'Un arreglo de longitud 3 tiene los índices válidos 0, 1 y 2.' },
        { line: 4, variables: { valores: [2, 5, 1], total: 0 }, output: '', explanation: 'El total comienza en cero.' },
        { line: 5, variables: { i: 0, total: 0 }, output: '', explanation: '0 < 3 es verdadero. Se permite el primer acceso.' },
        { line: 6, variables: { i: 0, total: 2 }, output: '', explanation: 'valores[0] es 2, por lo que total pasa a 2.' },
        { line: 5, variables: { i: 1, total: 2 }, output: '', explanation: 'Después del incremento, 1 < 3 sigue siendo verdadero.' },
        { line: 6, variables: { i: 1, total: 7 }, output: '', explanation: 'Se suma valores[1], que vale 5.' },
        { line: 5, variables: { i: 2, total: 7 }, output: '', explanation: '2 < 3 admite la última iteración válida.' },
        { line: 6, variables: { i: 2, total: 8 }, output: '', explanation: 'Se suma el último elemento, valores[2] = 1.' },
        { line: 5, variables: { i: 3, total: 8 }, output: '', explanation: '3 < 3 es falso. El cuerpo no accede a valores[3]. i sale de alcance al terminar el for.' },
        { line: 8, variables: { valores: [2, 5, 1], total: 8 }, output: '8', explanation: 'Se imprime la suma de los tres elementos.' }
      ],
      questions: [
        { id: 'cpp-lim-q1', prompt: '¿Cuál es el último índice válido de valores?', options: ['3', '2', '1'], answer: 1, explanation: 'Con tres elementos y numeración desde cero, el último índice es 3 - 1 = 2.', misconception: 'Confundir longitud con último índice.', hint: 'En los arreglos, el primer índice es 0: relaciona el tamaño con el último índice.' },
        { id: 'cpp-lim-q2', prompt: '¿Qué problema introduce cambiar i < 3 por i <= 3?', options: ['Ninguno: agrega un cero.', 'C++ detiene el bucle automáticamente.', 'Intentaría leer valores[3], fuera del arreglo.'], answer: 2, explanation: 'Ese acceso está fuera de límites y produce comportamiento indefinido; no hay una salida garantizada.', misconception: 'Suponer que C++ protege o rellena automáticamente un acceso inválido.', hint: 'Prueba mentalmente qué índice se intentaría usar cuando i alcanza el tamaño del arreglo.' },
        { id: 'cpp-lim-q3', prompt: '¿Por qué no se reinicia total dentro del cuerpo del bucle?', options: ['Porque debe conservar las sumas anteriores.', 'Porque C++ prohíbe asignar cero dentro de un for.', 'Porque un for solo permite variables constantes.'], answer: 0, explanation: 'Reiniciarlo en cada iteración descartaría lo acumulado en las anteriores.', misconception: 'Ignorar la persistencia necesaria del acumulador.', hint: 'Un acumulador conserva el resultado parcial de cada vuelta.' }
      ],
      takeaway: 'Comprueba la primera y la última iteración. Un acceso fuera del arreglo no tiene un resultado predecible.'
    },
    {
      id: 'cpp-division', language: 'cpp', title: 'La conversión llega a tiempo', level: 'Inicial', category: 'Tipos numéricos', duration: 8,
      description: 'Compara dos divisiones parecidas que producen resultados diferentes.',
      objective: 'Distinguir la conversión previa a una operación de la conversión de su resultado.',
      code: '#include <iostream>\nint main() {\n    int a = 5;\n    int b = 2;\n    double enteroPrimero = a / b;\n    double decimalPrimero = static_cast<double>(a) / b;\n    std::cout << enteroPrimero << "\\n";\n    std::cout << decimalPrimero;\n}',
      steps: [
        { line: 3, variables: { a: 5 }, output: '', explanation: 'a es un entero con valor 5.' },
        { line: 4, variables: { a: 5, b: 2 }, output: '', explanation: 'b también es entero y vale 2; el divisor no es cero.' },
        { line: 5, variables: { a: 5, b: 2, enteroPrimero: 2 }, output: '', explanation: 'a / b se calcula como división entera: 5 / 2 da 2. Luego se convierte ese 2 a double.' },
        { line: 6, variables: { a: 5, b: 2, enteroPrimero: 2, decimalPrimero: 2.5 }, output: '', explanation: 'La conversión de a ocurre antes de dividir. La operación en punto flotante da 2.5.' },
        { line: 7, variables: { enteroPrimero: 2, decimalPrimero: 2.5 }, output: '2', explanation: 'Con el formato predeterminado de cout, el double de valor 2 se muestra como 2.' },
        { line: 8, variables: { enteroPrimero: 2, decimalPrimero: 2.5 }, output: '2\n2.5', explanation: 'La segunda salida conserva la fracción calculada por la división en punto flotante.' }
      ],
      questions: [
        { id: 'cpp-div-q1', prompt: '¿Qué valor recibe enteroPrimero?', options: ['2.5', '2', '3'], answer: 1, explanation: 'La operación entre enteros se resuelve antes de asignarse al double.', misconception: 'Creer que el tipo de destino cambia retroactivamente la operación.', hint: 'Mira primero los tipos de a y b al dividir; el tipo de la variable destino viene después.' },
        { id: 'cpp-div-q2', prompt: '¿Qué conversión preserva aquí la parte decimal?', options: ['static_cast<double>(a / b)', 'Ninguna conversión puede hacerlo.', 'static_cast<double>(a) / b'], answer: 2, explanation: 'Al convertir un operando antes de la división, esta se realiza en punto flotante.', misconception: 'Convertir un resultado después de haber perdido la fracción.', hint: 'Para conservar fracciones, la conversión debe afectar a un operando antes de dividir.' },
        { id: 'cpp-div-q3', prompt: 'Si se cambiara b a 0, ¿sería correcto usar este código sin otra validación?', options: ['No: a / b tendría división entera por cero.', 'Sí: todo double evita la división por cero.', 'Sí: C++ devuelve cero en cualquier división por cero.'], answer: 0, explanation: 'La línea enteroPrimero contiene una división entre enteros. Debe comprobarse el divisor antes de ejecutarla.', misconception: 'Suponer que un tipo de destino vuelve segura cualquier operación previa.', hint: 'Comprueba el valor de b antes de que se realice la división entre enteros.' }
      ],
      takeaway: 'Identifica el tipo de los operandos en el momento de operar. La asignación sucede después.'
    },
    {
      id: 'cpp-referencias', language: 'cpp', title: 'Intercambiar de verdad', level: 'Intermedio', category: 'Funciones y referencias', duration: 11,
      description: 'Observa cómo dos parámetros por referencia modifican las variables originales.',
      objective: 'Defender la variable temporal y la diferencia entre parámetros por valor y por referencia.',
      code: '#include <iostream>\nvoid intercambiar(int& a, int& b) {\n    int temporal = a;\n    a = b;\n    b = temporal;\n}\nint main() {\n    int x = 2, y = 7;\n    intercambiar(x, y);\n    std::cout << x << " " << y;\n}',
      steps: [
        { line: 8, variables: { x: 2, y: 7 }, output: '', explanation: 'main crea dos variables independientes.' },
        { line: 9, variables: { x: 2, y: 7 }, output: '', explanation: 'La llamada enlaza a con x y b con y mediante referencias.' },
        { line: 3, variables: { x: 2, y: 7, a: 2, b: 7, temporal: 2 }, output: '', explanation: 'temporal guarda una copia del valor original de a, que es el valor de x.' },
        { line: 4, variables: { x: 7, y: 7, a: 7, b: 7, temporal: 2 }, output: '', explanation: 'a = b escribe en x. Ahora x e y valen 7, pero el 2 sigue guardado.' },
        { line: 5, variables: { x: 7, y: 2, a: 7, b: 2, temporal: 2 }, output: '', explanation: 'b = temporal escribe el valor original de x en y.' },
        { line: 10, variables: { x: 7, y: 2 }, output: '7 2', explanation: 'Al regresar, los parámetros y temporal salen de alcance; las modificaciones de x e y permanecen.' }
      ],
      questions: [
        { id: 'cpp-ref-q1', prompt: '¿Qué salida produce el programa?', options: ['2 7', '7 7', '7 2'], answer: 2, explanation: 'Los parámetros por referencia permiten modificar x e y desde la función.', misconception: 'Tratar parámetros por referencia como copias locales.', hint: 'Sigue x e y después de cada asignación y recuerda a qué variables están vinculadas las referencias.' },
        { id: 'cpp-ref-q2', prompt: '¿Para qué se guarda temporal antes de a = b?', options: ['Para conservar el valor original de a.', 'Para aumentar la velocidad del cout.', 'Para que a y b apunten al mismo entero.'], answer: 0, explanation: 'Sin conservar el valor original, a = b lo sobrescribiría antes de asignarlo a b.', misconception: 'Perder un dato necesario por el orden de las asignaciones.', hint: 'Antes de sobrescribir a, localiza dónde podría guardarse el valor que luego necesita b.' },
        { id: 'cpp-ref-q3', prompt: 'Si ambos parámetros fueran int, sin &, ¿qué imprimiría main?', options: ['7 2', '2 7', '2 2'], answer: 1, explanation: 'La función intercambiaría copias locales. x e y mantendrían sus valores originales.', misconception: 'Suponer que cualquier parámetro modifica automáticamente el argumento.', hint: 'Contrasta referencias con copias locales: ¿qué variables existen en main después de volver?' }
      ],
      takeaway: 'Sigue tanto los valores como las variables a las que se refieren los parámetros. El orden de las escrituras importa.'
    },
    {
      id: 'javascript-comparaciones', language: 'javascript', title: 'Un cero que es texto', level: 'Inicial', category: 'Comparaciones y tipos', duration: 8,
      description: 'Separa igualdad estricta, conversión de tipos y valor de verdad.',
      objective: 'Explicar tres resultados booleanos sin tratar una cadena como si fuera un número.',
      code: 'const entrada = "0";\nconst estricta = entrada === 0;\nconst flexible = entrada == 0;\nconst esNoVacio = Boolean(entrada);\nconsole.log(estricta, flexible, esNoVacio);',
      steps: [
        { line: 1, variables: { entrada: '0' }, output: '', explanation: 'Las comillas indican una cadena de texto con un carácter.' },
        { line: 2, variables: { entrada: '0', estricta: false }, output: '', explanation: 'La igualdad estricta no convierte los tipos: cadena y número son diferentes.' },
        { line: 3, variables: { entrada: '0', estricta: false, flexible: true }, output: '', explanation: 'En esta comparación, == convierte la cadena "0" a número antes de comparar.' },
        { line: 4, variables: { entrada: '0', estricta: false, flexible: true, esNoVacio: true }, output: '', explanation: 'Toda cadena no vacía es verdadera al convertirla a booleano, incluso "0".' },
        { line: 5, variables: { estricta: false, flexible: true, esNoVacio: true }, output: 'false true true', explanation: 'La salida reúne tres operaciones distintas, con reglas distintas.' }
      ],
      questions: [
        { id: 'js-comp-q1', prompt: '¿Por qué entrada === 0 produce false?', options: ['Porque los ceros nunca son iguales.', 'Porque entrada es una cadena y 0 es un número.', 'Porque === asigna un valor.'], answer: 1, explanation: 'La igualdad estricta distingue los tipos y no convierte la cadena a número.', misconception: 'Ignorar el tipo de los operandos en una comparación estricta.', hint: '=== compara tanto el valor como el tipo de cada operando.' },
        { id: 'js-comp-q2', prompt: '¿Qué valor produce Boolean("0")?', options: ['false', '0', 'true'], answer: 2, explanation: '"0" es una cadena no vacía. Su conversión a booleano da true.', misconception: 'Trasladar el valor de verdad del número 0 a la cadena "0".', hint: 'La cadena "0" tiene un carácter; no es una cadena vacía.' },
        { id: 'js-comp-q3', prompt: '¿Cuál sería el resultado de Boolean("")?', options: ['false', 'true', 'Un error de sintaxis.'], answer: 0, explanation: 'La cadena vacía sí se convierte en false; el contenido y el tipo deben distinguirse.', misconception: 'Generalizar que todas las cadenas son verdaderas sin revisar el caso vacío.', hint: 'Prueba la regla con una cadena que no contiene ningún carácter.' }
      ],
      takeaway: 'Identifica primero el tipo y después la operación. Igualdad y conversión a booleano responden preguntas distintas.'
    },
    {
      id: 'javascript-arreglos', language: 'javascript', title: 'Transformar sin compartir la lista', level: 'Inicial', category: 'Arreglos', duration: 9,
      description: 'Observa qué produce map y qué ocurre al modificar después el arreglo original.',
      objective: 'Distinguir un arreglo nuevo de una referencia al arreglo original.',
      code: 'const numeros = [1, 2, 3];\nconst dobles = numeros.map(n => n * 2);\nnumeros.push(4);\nconsole.log(numeros.join(","));\nconsole.log(dobles.join(","));',
      steps: [
        { line: 1, variables: { numeros: [1, 2, 3] }, output: '', explanation: 'numeros referencia un arreglo de tres elementos.' },
        { line: 2, variables: { numeros: [1, 2, 3], dobles: [2, 4, 6] }, output: '', explanation: 'map aplica la función a cada elemento y devuelve otro arreglo. Esta función no modifica numeros.' },
        { line: 3, variables: { numeros: [1, 2, 3, 4], dobles: [2, 4, 6] }, output: '', explanation: 'push modifica numeros. dobles ya existe y no se vuelve a calcular.' },
        { line: 4, variables: { numeros: [1, 2, 3, 4], dobles: [2, 4, 6] }, output: '1,2,3,4', explanation: 'join construye el texto mostrado; no elimina elementos del arreglo.' },
        { line: 5, variables: { numeros: [1, 2, 3, 4], dobles: [2, 4, 6] }, output: '1,2,3,4\n2,4,6', explanation: 'dobles contiene los resultados de la llamada original a map, sin un 8 adicional.' }
      ],
      questions: [
        { id: 'js-arr-q1', prompt: '¿Qué contiene dobles al final?', options: ['[2, 4, 6]', '[2, 4, 6, 8]', '[1, 2, 3, 4]'], answer: 0, explanation: 'Se creó con los tres elementos existentes en la llamada a map y no se recalculó después.', misconception: 'Suponer que un resultado calculado se actualiza automáticamente con su origen.', hint: 'map calcula un nuevo arreglo en esa llamada; luego push modifica el arreglo de origen.' },
        { id: 'js-arr-q2', prompt: '¿Por qué numeros.push(4) es válido aunque numeros sea const?', options: ['Porque const equivale a let para los arreglos.', 'Porque no se reasigna la variable; se modifica el objeto referenciado.', 'Porque push ignora todas las restricciones del lenguaje.'], answer: 1, explanation: 'const impide reasignar numeros a otro valor, pero no vuelve inmutable el arreglo.', misconception: 'Confundir una referencia constante con un objeto inmutable.', hint: 'const impide reasignar el nombre, pero pregúntate si eso congela el objeto por dentro.' },
        { id: 'js-arr-q3', prompt: 'Con un arreglo inicial vacío, ¿qué devolvería [].map(n => n * 2)?', options: ['[0]', 'undefined', 'Un arreglo vacío.'], answer: 2, explanation: 'No hay elementos a los que aplicar la función; map devuelve otro arreglo vacío.', misconception: 'Suponer que una transformación genera elementos cuando no recibe ninguno.', hint: 'map devuelve un resultado por cada elemento que recorre.' }
      ],
      takeaway: 'Pregunta qué operación crea un arreglo, cuál lo modifica y en qué momento se calculó cada resultado.'
    },
    {
      id: 'javascript-alcance', language: 'javascript', title: 'Dos variables con el mismo nombre', level: 'Intermedio', category: 'Alcance de variables', duration: 10,
      description: 'Sigue una variable local que oculta temporalmente a otra.',
      objective: 'Distinguir el alcance del bloque del alcance exterior sin mezclar sus valores.',
      code: 'let total = 10;\nif (true) {\n    let total = 2;\n    total += 3;\n    console.log(total);\n}\nconsole.log(total);',
      steps: [
        { line: 1, variables: { 'total exterior': 10 }, output: '', explanation: 'Se declara total en el alcance exterior.' },
        { line: 2, variables: { 'total exterior': 10 }, output: '', explanation: 'La condición true entra al bloque.' },
        { line: 3, variables: { 'total exterior': 10, 'total del bloque': 2 }, output: '', explanation: 'let declara otra variable. Dentro del bloque, ese nombre oculta a la exterior.' },
        { line: 4, variables: { 'total exterior': 10, 'total del bloque': 5 }, output: '', explanation: 'La suma modifica el total del bloque: 2 + 3 = 5.' },
        { line: 5, variables: { 'total exterior': 10, 'total del bloque': 5 }, output: '5', explanation: 'Dentro del bloque se consulta la variable local.' },
        { line: 7, variables: { 'total exterior': 10 }, output: '5\n10', explanation: 'La variable del bloque ya no está en alcance. Se consulta el total exterior, que nunca cambió.' }
      ],
      questions: [
        { id: 'js-scope-q1', prompt: '¿Qué dos valores se muestran, en orden?', options: ['5 y 5', '5 y 10', '13 y 13'], answer: 1, explanation: 'La primera salida usa el total del bloque; la segunda usa el exterior.', misconception: 'Mezclar variables distintas porque comparten un nombre.', hint: 'Ubica cada console.log respecto de las llaves y piensa qué declaración ve cada uno.' },
        { id: 'js-scope-q2', prompt: 'Si la línea 3 fuera total = 2; sin let, ¿qué mostraría la última línea?', options: ['10', '2', '5'], answer: 2, explanation: 'Sin una nueva declaración, se asignaría 2 al total exterior y luego se le sumarían 3.', misconception: 'Confundir una declaración local con una asignación a una variable existente.', hint: 'Sin let no nace una variable nueva en el bloque; sigue la asignación del nombre existente.' },
        { id: 'js-scope-q3', prompt: '¿Qué sucede con el total declarado dentro del bloque al salir de él?', options: ['Deja de ser accesible por ese nombre fuera del bloque.', 'Reemplaza automáticamente al total exterior.', 'Se convierte automáticamente en una variable global.'], answer: 0, explanation: 'let tiene alcance de bloque. Esa declaración no se extiende fuera de las llaves.', misconception: 'Suponer que todas las variables de una función o página comparten alcance.', hint: 'let limita su alcance al bloque entre llaves donde se declaró.' }
      ],
      takeaway: 'Anota el alcance junto al nombre. Dos declaraciones con el mismo nombre pueden representar dos variables independientes.'
    },
    {
      id: 'java-cuenta-regresiva', language: 'java', title: 'Una condición que termina', level: 'Inicial', category: 'Bucles e invariantes', duration: 9,
      description: 'Comprueba qué cambia en cada vuelta y por qué el bucle finaliza.',
      objective: 'Relacionar la suma acumulada, el decremento y la condición de salida.',
      code: 'class Main {\n    public static void main(String[] args) {\n        int n = 3;\n        int suma = 0;\n        while (n > 0) {\n            suma += n;\n            n--;\n        }\n        System.out.println(suma);\n    }\n}',
      steps: [
        { line: 3, variables: { n: 3 }, output: '', explanation: 'La cuenta empieza en 3.' },
        { line: 4, variables: { n: 3, suma: 0 }, output: '', explanation: 'No se ha sumado ningún valor todavía.' },
        { line: 5, variables: { n: 3, suma: 0 }, output: '', explanation: '3 > 0 permite la primera iteración.' },
        { line: 6, variables: { n: 3, suma: 3 }, output: '', explanation: 'Se suma el valor actual de n antes de reducirlo.' },
        { line: 7, variables: { n: 2, suma: 3 }, output: '', explanation: 'n-- reduce n en una unidad.' },
        { line: 6, variables: { n: 2, suma: 5 }, output: '', explanation: 'La condición con n = 2 fue verdadera y se suma 2.' },
        { line: 7, variables: { n: 1, suma: 5 }, output: '', explanation: 'La segunda reducción deja n en 1.' },
        { line: 6, variables: { n: 1, suma: 6 }, output: '', explanation: '1 > 0 permite otra iteración y se suma 1.' },
        { line: 7, variables: { n: 0, suma: 6 }, output: '', explanation: 'n llega a cero.' },
        { line: 5, variables: { n: 0, suma: 6 }, output: '', explanation: '0 > 0 es falso. El cuerpo ya no vuelve a ejecutarse.' },
        { line: 9, variables: { n: 0, suma: 6 }, output: '6', explanation: 'El resultado acumulado es 3 + 2 + 1 = 6.' }
      ],
      questions: [
        { id: 'java-loop-q1', prompt: '¿Cuántas veces se ejecuta suma += n con n inicial igual a 3?', options: ['2', '4', '3'], answer: 2, explanation: 'Se ejecuta para n igual a 3, 2 y 1; no para n igual a 0.', misconception: 'Contar como iteración una evaluación falsa de la condición.', hint: 'Enumera las veces que la condición es verdadera; decrementa antes de volver a comprobar.' },
        { id: 'java-loop-q2', prompt: '¿Qué explica que este bucle termine para n inicial igual a 3?', options: ['n disminuye hasta que n > 0 resulta falso.', 'while siempre se ejecuta tres veces.', 'suma se vuelve demasiado grande.'], answer: 0, explanation: 'El decremento acerca n al límite de salida en cada iteración de este ejemplo.', misconception: 'Desconectar la actualización del estado de la condición de terminación.', hint: 'Busca la variable que cambia y conecta ese cambio con el límite de salida.' },
        { id: 'java-loop-q3', prompt: 'Si n empezara en 0, ¿qué se imprimiría?', options: ['1', '0', 'Nada, porque while impediría llegar al print.'], answer: 1, explanation: 'La condición inicial sería falsa. Se omite el cuerpo y se imprime suma, que conserva el cero.', misconception: 'Confundir omitir un bucle con terminar el programa.', hint: 'while revisa la condición antes del cuerpo; luego observa qué instrucciones vienen después.' }
      ],
      takeaway: 'Para defender un bucle, explica qué conserva, qué cambia y cómo ese cambio permite llegar a la salida.'
    },
    {
      id: 'sql-grupos', language: 'sql', title: 'Primero filas, después grupos', level: 'Intermedio', category: 'Consultas y agrupación', duration: 12,
      description: 'Visualiza las etapas lógicas de una consulta con WHERE y HAVING.',
      objective: 'Explicar qué filtra cada condición y cómo se obtiene el total por cliente.',
      code: "WITH ventas(cliente, importe) AS (\n    VALUES ('Ana', 20), ('Ana', 30), ('Luis', 10), ('Luis', 5)\n)\nSELECT cliente, SUM(importe) AS total\nFROM ventas\nWHERE importe >= 10\nGROUP BY cliente\nHAVING SUM(importe) >= 25\nORDER BY total DESC;",
      steps: [
        { line: 2, variables: { filas: ['Ana | 20', 'Ana | 30', 'Luis | 10', 'Luis | 5'] }, output: '', explanation: 'Etapa lógica didáctica: la CTE define cuatro filas. Esta visualización no representa el plan físico de un motor SQL.' },
        { line: 5, variables: { filas: ['Ana | 20', 'Ana | 30', 'Luis | 10', 'Luis | 5'] }, output: '', explanation: 'FROM toma las filas de ventas como fuente de la consulta.' },
        { line: 6, variables: { filas: ['Ana | 20', 'Ana | 30', 'Luis | 10'] }, output: '', explanation: 'WHERE conserva las filas cuyo importe es al menos 10. La fila de Luis con importe 5 queda fuera.' },
        { line: 7, variables: { grupos: ['Ana: 20 + 30 = 50', 'Luis: 10 = 10'] }, output: '', explanation: 'GROUP BY reúne las filas restantes por cliente. Los totales se calculan con esas filas filtradas.' },
        { line: 8, variables: { grupos: ['Ana: 50'] }, output: '', explanation: 'HAVING filtra grupos por su suma: Ana cumple 50 >= 25; Luis no cumple 10 >= 25.' },
        { line: 4, variables: { resultado: ['Ana | 50'] }, output: '', explanation: 'SELECT proyecta el cliente y el total del grupo que quedó. Seguimos el orden lógico, no el orden escrito.' },
        { line: 9, variables: { resultado: ['Ana | 50'] }, output: 'cliente | total\nAna | 50', explanation: 'ORDER BY organiza el resultado por total descendente; con una fila no cambia su orden.' }
      ],
      questions: [
        { id: 'sql-grp-q1', prompt: '¿Qué fila elimina WHERE importe >= 10?', options: ['Luis | 10', 'Luis | 5', 'Ana | 20'], answer: 1, explanation: '5 no alcanza el límite. El valor 10 sí se incluye porque la condición usa >=.', misconception: 'Confundir un límite inclusivo con uno exclusivo.', hint: 'El símbolo >= incluye 10; busca cuál de las filas queda por debajo de ese límite.' },
        { id: 'sql-grp-q2', prompt: '¿Por qué se usa HAVING para SUM(importe) >= 25?', options: ['Porque filtra el resultado de la agregación por grupo.', 'Porque WHERE solo acepta texto.', 'Porque HAVING siempre reemplaza a WHERE.'], answer: 0, explanation: 'WHERE filtra filas antes de agrupar; HAVING puede evaluar las sumas de los grupos formados.', misconception: 'Mezclar el filtrado de filas con el filtrado de grupos.', hint: 'Distingue entre filtrar filas y filtrar grupos ya calculados.' },
        { id: 'sql-grp-q3', prompt: 'Antes de HAVING, ¿cuál es la suma del grupo de Luis?', options: ['15', '25', '10'], answer: 2, explanation: 'La fila con importe 5 ya fue descartada por WHERE. Solo queda el importe 10.', misconception: 'Agregar datos que fueron eliminados en una etapa previa.', hint: 'Aplica el filtro de filas antes de sumar por cliente.' }
      ],
      takeaway: 'Razona por etapas lógicas: fuente, filtro de filas, grupos, filtro de grupos, selección y orden. El motor puede elegir otro plan físico.'
    },
    {
      id: 'typescript-tipos', language: 'typescript', title: 'Una unión, dos caminos', level: 'Intermedio', category: 'Tipos y decisiones', duration: 10,
      description: 'Sigue una función que trata de forma distinta números y cadenas.',
      objective: 'Defender cómo typeof permite elegir una operación y por qué una anotación no convierte datos.',
      code: 'function duplicar(valor: number | string): number {\n    if (typeof valor === "string") {\n        return Number(valor) * 2;\n    }\n    return valor * 2;\n}\nconst desdeTexto = duplicar("12");\nconst desdeNumero = duplicar(3);\nconsole.log(desdeTexto, desdeNumero);',
      steps: [
        { line: 7, variables: { argumento: '12' }, output: '', explanation: 'La primera llamada recibe una cadena, no el número 12.' },
        { line: 2, variables: { valor: '12' }, output: '', explanation: 'typeof valor da "string". TypeScript estrecha el tipo de valor a string dentro de esta rama.' },
        { line: 3, variables: { valor: '12', 'retorno de primera llamada': 24 }, output: '', explanation: 'Number convierte "12" a 12. La multiplicación da 24 y return termina esta llamada.' },
        { line: 7, variables: { desdeTexto: 24 }, output: '', explanation: 'El resultado retornado se asigna a desdeTexto.' },
        { line: 8, variables: { desdeTexto: 24, argumento: 3 }, output: '', explanation: 'La segunda llamada recibe un número.' },
        { line: 2, variables: { desdeTexto: 24, valor: 3 }, output: '', explanation: 'typeof valor no es "string". Se omite la primera rama.' },
        { line: 5, variables: { desdeTexto: 24, valor: 3, 'retorno de segunda llamada': 6 }, output: '', explanation: 'En este camino valor es number; 3 * 2 produce 6.' },
        { line: 8, variables: { desdeTexto: 24, desdeNumero: 6 }, output: '', explanation: 'Se almacena el resultado de la segunda llamada.' },
        { line: 9, variables: { desdeTexto: 24, desdeNumero: 6 }, output: '24 6', explanation: 'Los dos caminos retornan valores numéricos en este ejemplo.' }
      ],
      questions: [
        { id: 'ts-union-q1', prompt: '¿Qué permite saber typeof valor === "string" dentro de la rama verdadera?', options: ['Que valor ya se convirtió en número.', 'Que valor es una cadena en esa rama.', 'Que valor no puede estar vacío.'], answer: 1, explanation: 'La comprobación permite estrechar el tipo, pero no valida el contenido de la cadena.', misconception: 'Confundir una comprobación de tipo con conversión o validación de contenido.', hint: 'typeof ayuda a estrechar el tipo en esa rama; no modifica el dato recibido.' },
        { id: 'ts-union-q2', prompt: '¿Qué retornaría duplicar("hola") con esta implementación?', options: ['0', '"holahola"', 'NaN'], answer: 2, explanation: 'Number("hola") produce NaN, y NaN multiplicado por 2 sigue siendo NaN. Haría falta validar para rechazar ese caso.', misconception: 'Suponer que toda cadena aceptada por un tipo contiene un número válido.', hint: 'Number puede producir un valor especial si el texto no representa un número; piensa qué ocurre al multiplicarlo.' },
        { id: 'ts-union-q3', prompt: '¿Qué hace por sí sola la anotación number | string en tiempo de ejecución?', options: ['No convierte el argumento ni agrega validación automática.', 'Convierte todas las cadenas a números.', 'Impide que existan valores NaN.'], answer: 0, explanation: 'Las anotaciones ayudan al análisis de tipos y se eliminan al compilar. Las conversiones y validaciones requieren instrucciones reales.', misconception: 'Atribuir a los tipos estáticos conversiones o comprobaciones automáticas en ejecución.', hint: 'Las anotaciones orientan al compilador, pero desaparecen al ejecutar el JavaScript.' }
      ],
      takeaway: 'Un tipo describe posibilidades. La comprobación elige un camino y la conversión transforma el dato; son responsabilidades distintas.'
    }
  ]
};
