const tools = [
  {
    name: 'Productividad',
    icon: 'Focus',
    folder: true,
    apps: [
      { name: 'Calendario [BETA]', icon: 'Calendar', url: 'Apps/calendario.html' },
      { name: 'Kanban', icon: 'Kanban-Square', url: 'Apps/kanban.html' },
      { name: 'Notas', icon: 'Sticky-Notes', url: 'Apps/notas.html' },
      { name: 'Cuenta atras', icon: 'clock-4', url: 'Apps/countdown.html' },
      { name: 'Contador', icon: 'List-Ordered', url: 'Apps/counter.html' },
      { name: 'Teleprompter', icon: 'scroll-text', url: 'Apps/teleprompter.html' }
    ]
  },
  {
    name: 'Utilidades',
    icon: 'Toolbox',
    folder: true,
    apps: [
      { name: 'Calculadora de dinero', icon: 'Coins', url: 'Apps/dinero.html' },
      { name: 'Calculadora tiempo de descarga', icon: 'Download', url: 'Apps/calculadora-descarga.html' },
      { name: 'Medidas', icon: 'Ruler', url: 'Apps/medidas.html' },
      { name: 'Conversor zonas horarias', icon: 'globe', url: 'Apps/horarios.html' },
      { name: 'Visualizador de progreso', icon: 'Loader2', url: 'Apps/progreso.html' },
      { name: 'Generador de código QR', icon: 'Qr-Code', url: 'Apps/qr.html' },
      { name: 'Duolingo Tools', icon: 'Brick-Wall-Fire', url: 'Apps/duolingo.html' },
      { name: 'LED', icon: 'grid', url: 'Apps/led.html' },
      { name: 'Pastebin - BETA', icon: 'clipboard', url: 'Apps/pastebin.html' }
    ]
  },
  {
    name: 'Texto y escritura',
    icon: 'Text_Select',
    folder: true,
    apps: [
      { name: 'Typer', icon: 'Keyboard', url: 'Apps/typing.html' },
      { name: 'Símbolos', icon: 'Images', url: 'Apps/symbols.html' },
      { name: 'Comparador de Texto', icon: 'split', url: 'Apps/comparador.html' },
      { name: 'Contador de Palabras', icon: 'binary', url: 'Apps/contador-palabras.html' },
      { name: 'Limpiador de textos', icon: 'sparkles', url: 'Apps/limpia-textos.html' },
      { name: 'Mayúsculas - minúsculas', icon: 'case-sensitive', url: 'Apps/mayus-minus.html' },
      { name: 'Generador Lorem Ipsum', icon: 'Newspaper', url: 'Apps/lorem-ipsum.html' },
      { name: 'Fancy Text', icon: 'Letter-Text', url: 'Apps/text.html' },
      { name: 'Combos', icon: 'Pencil-Sparkles', url: 'Apps/combos.html' }
    ]
  },
  {
    name: 'Conversores',
    icon: 'Arrow-Left-Right',
    folder: true,
    apps: [
      { name: 'Conversor de unidades', icon: 'Arrow-Left-Right', url: 'Apps/conversor.html' },
      { name: 'Conversor a Base64', icon: 'upload-cloud', url: 'Apps/base64.html' },
      { name: 'Conversor Binario', icon: 'binary', url: 'Apps/binario.html' },
      { name: 'Conversor Morse', icon: 'radio', url: 'Apps/morse.html' },
      { name: 'Conversor de Números Romanos', icon: 'hash', url: 'Apps/num-romanos.html' },
      { name: 'Conversor de Números a Letras', icon: 'type', url: 'Apps/num-let.html' },
      { name: 'Traductor Wingdings', icon: 'sparkles', url: 'Apps/wingdings.html' }
    ]
  },
  {
    name: 'Diseño y multimedia',
    icon: 'palette',
    folder: true,
    apps: [
      { name: 'Bocetos', icon: 'Pencil-Line', url: 'Apps/bocetos.html' },
      { name: 'Selector de color', icon: 'pipette', url: 'Apps/color.html' },
      { name: 'Editor de fotos', icon: 'image', url: 'Apps/editor-fotos.html' },
      { name: 'Gradients', icon: 'palette', url: 'Apps/gradients.html' },
      { name: 'Metadata', icon: 'layers', url: 'Apps/exif.html' },
      { name: 'Estudio de Ritmos', icon: 'music', url: 'Apps/estudio-ritmos.html' },
      { name: 'Lector de Texto a Voz', icon: 'speech', url: 'Apps/tts.html' },
      { name: 'Creador de memes', icon: 'Laugh', url: 'Apps/meme.html' },
      { name: 'Creador de Posts de Noticias', icon: 'newspaper', url: 'Apps/noticias.html' }
    ]
  },
  {
    name: 'Entretenimiento',
    icon: 'dices',
    folder: true,
    apps: [
      { name: 'Ruleta aleatoria', icon: 'Ferris-Wheel', url: 'Apps/aleatorio.html' },
      { name: 'Número aleatorio', icon: 'dices', url: 'Apps/n-aleatorio.html' },
      { name: 'CPS test', icon: 'gauge', url: 'Apps/cps-test.html' },
      { name: 'Creador de Tierlist', icon: 'list-ordered', url: 'Apps/tierlist.html' },
      { name: 'Quiz Studio', icon: 'brain-circuit', url: 'Apps/quiz-studio.html' },
      { name: 'Rosco', icon: 'help-circle', url: 'Apps/rosco.html' },
      { name: 'Memory (temporalmente)', icon: 'brain', url: 'Games/memory.html' }
    ]
  },
  {
    name: 'Minecraft',
    icon: 'Cuboid',
    folder: true,
    apps: [
      { name: 'CraftPalette', icon: 'Command', url: 'Apps/craftpalette.html' },
      { name: 'Mod compatibility checker', icon: 'List-Check', url: 'Apps/modchecker.html' }
    ]
  },
  {
    name: 'Sistema y desarrollo',
    icon: 'Settings2',
    folder: true,
    apps: [
      { name: 'Material You', icon: 'palette', url: 'Apps/material-you-new.html' },
      { name: 'Galería de iconos', icon: 'Layout-List', url: 'Apps/icons.html' },
      { name: 'App Maker', icon: 'Columns-Settings', url: 'Apps/appmaker.html' },
      { name: 'Visor HTML', icon: 'square-terminal', url: 'Apps/html-preview.html' },
      { name: 'Cursor CSS', icon: 'mouse-pointer', url: 'Apps/cursor-css.html' },
      { name: 'System Info', icon: 'monitor-cog', url: 'Apps/system-info.html' },
      { name: 'Labs', icon: 'flask-conical', url: 'labs.html' },
      { name: 'Consejos', icon: 'lightbulb', url: 'Apps/consejos.html' }
    ]
  }
];

const hiddenApp = { name: 'Neo GameCenter', icon: 'Gamepad2', url: 'games.html' };
const hiddenApps = [hiddenApp];

const appKeywords = {
  'Apps/dinero.html': ['dinero', 'moneda', 'efectivo', 'finanzas', 'presupuesto', 'gastos', 'ingresos', 'calculadora', 'cuenta', 'ahorrar', 'billetes', 'plata', 'money', 'cash', 'finance', 'budget', 'divisas', 'costos', 'economia', 'contabilidad', 'saldo', 'inversion', 'calculo', 'precio', 'pago', 'caja', 'banco', 'centavos', 'euros', 'dolares'],
  'Apps/calculadora-descarga.html': ['descarga', 'velocidad', 'tiempo', 'internet', 'red', 'megabits', 'megabytes', 'giga', 'fibra', 'wifi', 'download', 'speed', 'time', 'calculo', 'estimacion', 'archivo', 'peso', 'bajar', 'transferencia', 'ancho de banda', 'mbps', 'kbps', 'latency', 'conexion', 'duracion', 'espera', 'torrent', 'stream', 'loader', 'network'],
  'Apps/medidas.html': ['medidas', 'regla', 'dimension', 'tamaño', 'longitud', 'escala', 'centimetros', 'milimetros', 'pulgadas', 'metros', 'ruler', 'measure', 'size', 'ancho', 'alto', 'profundidad', 'proporcion', 'distancia', 'calibrar', 'pantalla', 'pixeles', 'geometria', 'trazado', 'dibujo', 'linea', 'herramienta', 'metric', 'inches', 'cm', 'mm'],
  'Apps/progreso.html': ['progreso', 'visualizador', 'porcentaje', 'barra', 'carga', 'estado', 'avance', 'loading', 'progress', 'bar', 'tracker', 'metas', 'objetivos', 'completado', 'proceso', 'seguimiento', 'porciento', 'status', 'indicador', 'grafico', 'animacion', 'pasos', 'fases', 'etapas', 'monitoreo', 'rendimiento', 'logro', 'tareas', 'actualizacion', 'porcentual'],
  'Apps/countdown.html': ['cuenta atras', 'temporizador', 'reloj', 'cronometro', 'tiempo', 'alarma', 'timer', 'countdown', 'segundos', 'minutos', 'horas', 'dias', 'plazo', 'limite', 'evento', 'fecha', 'recordatorio', 'espera', 'avisador', 'alerta', 'reversa', 'final', 'duracion', 'intervalo', 'lapso', 'stopwatch', 'clock', 'timebox', 'deadline', 'vencimiento'],
  'Apps/duolingo.html': ['duolingo', 'idiomas', 'aprender', 'ingles', 'vocabulario', 'racha', 'streak', 'practica', 'estudio', 'lecciones', 'herramientas', 'idioma', 'languages', 'learn', 'english', 'traduccion', 'pronunciacion', 'gramatica', 'ejercicios', 'fluidez', 'palabras', 'frases', 'hablar', 'escuchar', 'leer', 'escribir', 'xp', 'niveles', 'bho', 'owl'],
  'Apps/counter.html': ['contador', 'contar', 'clicks', 'pulsador', 'numeros', 'incrementar', 'decrementar', 'conteo', 'inventario', 'asistencia', 'personas', 'cosas', 'objetos', 'sumar', 'restar', 'clicker', 'counter', 'tally', 'registro', 'lista', 'secuencia', 'cantidad', 'total', 'marcador', 'puntuacion', 'puntos', 'digital', 'manual', 'unidades', 'cifras'],
  'Apps/qr.html': ['qr', 'codigo', 'generador', 'escanear', 'enlace', 'link', 'url', 'barras', 'code', 'qrcode', 'crear', 'diseño', 'matriz', 'texto', 'compartir', 'imagen', 'descargar', 'vector', 'informacion', 'lectura', 'escaner', 'digital', 'rapido', 'acceso', 'tarjeta', 'wifi', 'contacto', 'vcard', 'creador', 'generar'],
  'Apps/bocetos.html': ['bocetos', 'dibujo', 'bosquejo', 'esbozo', 'ideas', 'pintar', 'ilustrar', 'diseño', 'lienzo', 'lapiz', 'trazos', 'arte', 'creativo', 'block', 'cuaderno', 'libreta', 'digital', 'pad', 'colorear', 'acuarela', 'sombreado', 'textura', 'base', 'plantilla', 'modelo', 'concepto', 'practicar', 'diario', 'anime', 'sketch'],
  'Apps/color.html': ['color', 'selector', 'paleta', 'hexadecimal', 'RGB', 'HTML', 'CSS', 'diseño', 'web', 'diseño-gráfico', 'cuentagotas', 'RGBa', 'CMYK', 'HSL', 'códigos', 'herramientas', 'online', 'capturador', 'combinación', 'muestra', 'creador', 'paletas', 'matiz', 'saturación', 'brillo', 'tonalidad', 'generar', 'copiar', 'pegar', 'diseño-web', 'digital'],
  'Apps/editor-fotos.html': ['foto', 'imagen', 'editor', 'editar', 'recortar', 'crop', 'redimensionar', 'resize', 'filtros', 'efectos', 'rotar', 'girar', 'ajustar', 'brillo', 'contraste', 'saturacion', 'pixel', 'png', 'jpg', 'jpeg', 'webp', 'canvas', 'dibujo', 'pincel', 'texto', 'mascara', 'optimizar', 'compresión', 'fotomontaje', 'retocar'],
  'Apps/horarios.html': ['hora', 'zonas', 'horarias', 'conversor', 'reloj', 'mundial', 'tiempo', 'utc', 'gmt', 'timezone', 'convertidor', 'internacional', 'paises', 'ciudades', 'desfase', 'diferencia', 'calendario', 'agenda', 'reunion', 'horario', 'verano', 'invierno', 'programar', 'sincronizar', 'epoch', 'timestamp', 'local', 'militar', 'am', 'pm'],
  'Apps/gradients.html': ['gradients', 'gradient', 'degradados', 'degradado', 'generador', 'fondo', 'background', 'colores', 'color', 'css', 'diseño', 'web', 'gradiente lineal', 'gradiente radial', 'imagen', 'exportar', 'paleta', 'transiciones'],
  'Apps/exif.html': ['metadata', 'metadatos', 'exif', 'viewer', 'visor', 'fotos', 'imágenes', 'privacidad', 'ubicación', 'lector', 'raw', 'iptc', 'xmp', 'vídeo', 'datos', 'cámara', 'gps', 'propiedades', 'seguridad', 'extractor'],
  'Apps/pastebin.html': ['pastebin', 'paste', 'código', 'codigo', 'compartir', 'texto', 'snippet', 'fragmento', 'programación', 'programacion', 'archivos', 'enlace', 'url', 'clipboard', 'portapapeles', 'guardar', 'historial', 'desarrollador'],
  'Apps/led.html': ['led', 'marquesina', 'cartel', 'texto', 'desplazamiento', 'scroll', 'ticker', 'display', 'pantalla', 'mensaje', 'letrero', 'matriz', 'publicidad', 'fuentes', 'animación', 'animacion', 'texto luminoso'],
  'Apps/teleprompter.html': ['teleprompter', 'teleprónter', 'telepronter', 'prompter', 'guion', 'guión', 'lectura', 'leer', 'texto', 'desplazamiento', 'scroll', 'presentación', 'presentacion', 'discurso', 'locución', 'locucion', 'oratoria', 'escritor'],
  'Apps/cps-test.html': ['cps', 'clicks', 'clicks por segundo', 'test', 'prueba', 'ratón', 'mouse', 'velocidad', 'clic', 'click', 'pulsaciones', 'récord', 'record', 'puntuación', 'puntuacion', 'juego', 'reflejos', 'click speed test'],
  'Apps/n-aleatorio.html': ['número aleatorio', 'numeros aleatorios', 'números aleatorios', 'azar', 'aleatorio', 'generador de números', 'random number', 'randomizer', 'rango', 'mínimo', 'maximo', 'máximo', 'min', 'max', 'adivinar', 'sorteo', 'dados', 'generar números'],
  'Apps/calendario.html': ['calendario', 'fechas', 'meses', 'dias', 'semanas', 'año', 'agenda', 'citas', 'eventos', 'reuniones', 'organizacion', 'planificador', 'recordatorios', 'planear', 'gestion', 'tiempo', 'horario', 'alerta', 'notificacion', 'beta', 'calendar', 'schedule', 'planner', 'events', 'tasks', 'tareas', 'cronograma', 'eficiencia', 'productividad', 'rutina'],
  'Apps/kanban.html': ['kanban', 'tablero', 'tareas', 'proyectos', 'organizacion', 'flujo', 'trello', 'pendientes', 'proceso', 'hecho', 'tarjetas', 'productividad', 'gestion', 'equipo', 'metodologia', 'agile', 'scrum', 'board', 'tasks', 'todo', 'doing', 'done', 'columna', 'seguimiento', 'planificacion', 'eficiencia', 'flujo de trabajo', 'prioridades', 'asignar', 'estatus'],
  'Apps/notas.html': ['notas', 'bloc', 'escribir', 'apuntes', 'texto', 'recordar', 'ideas', 'postit', 'sticky', 'libreta', 'cuaderno', 'guardar', 'informacion', 'borrador', 'edicion', 'editor', 'notes', 'notepad', 'memo', 'listas', 'recordatorios', 'pensamientos', 'rapido', 'almacenar', 'organizar', 'contenido', 'papel', 'digital', 'crear', 'historial'],
  'Apps/typing.html': ['mecanografía', 'typer', 'escribir', 'teclado', 'typing', 'velocidad', 'precision', 'pulsaciones', 'wpm', 'ppm', 'test', 'prueba', 'practica', 'entrenamiento', 'letras', 'dedos', 'agilidad', 'juego', 'texto', 'copiar', 'rapidez', 'errores', 'caracteres', 'ejercicio', 'aprender', 'keyboard', 'speedtest', 'keybr', 'typewriter', 'palabras'],
  'Apps/symbols.html': ['simbolos', 'letras', 'emoji', 'signos', 'caracteres', 'especiales', 'iconos', 'emoticonos', 'unicode', 'fuentes', 'tipografia', 'copiar', 'pegar', 'decoracion', 'texto', 'symbols', 'chars', 'ascii', 'glifos', 'matematicos', 'flechas', 'estrellas', 'corazones', 'raros', 'teclado', 'lenguaje', 'herramienta', 'lista', 'catalogo', 'diseño'],
  'Apps/comparador.html': ['comparador', 'texto', 'diferencias', 'diff', 'cambios', 'versiones', 'cotejar', 'revisar', 'plagio', 'similitud', 'original', 'copia', 'lineas', 'palabras', 'modificado', 'corregido', 'editor', 'herramienta', 'analisis', 'contrastar', 'paralelo', 'split', 'compare', 'text', 'match', 'desviacion', 'coincidencia', 'revision', 'verificar', 'archivo'],
  'Apps/contador-palabras.html': ['contador', 'palabras', 'caracteres', 'letras', 'texto', 'lineas', 'parrafos', 'conteo', 'longitud', 'limite', 'redaccion', 'ensayo', 'articulos', 'blog', 'seo', 'words', 'counter', 'characters', 'spaces', 'espacios', 'analisis', 'estadisticas', 'lectura', 'tiempo', 'frases', 'vocales', 'consonantes', 'gramatica', 'escribir', 'documento'],
  'Apps/limpia-textos.html': ['limpiador', 'textos', 'formato', 'espacios', 'saltos', 'limpiar', 'depurar', 'corregir', 'reemplazar', 'quitar', 'eliminar', 'html', 'etiquetas', 'caracteres extraños', 'cleaner', 'text', 'format', 'trim', 'regex', 'purificar', 'ordenar', 'normalizar', 'lineas vacias', 'acentos', 'tabulaciones', 'simbolos', 'edicion', 'utilidad', 'texto plano', 'sparkles'],
  'Apps/mayus-minus.html': ['mayúsculas', 'minúsculas', 'convertir', 'texto', 'cambiar', 'capitalizar', 'letra', 'alternar', 'case', 'sensitive', 'uppercase', 'lowercase', 'invertir', 'oracion', 'titulo', 'formato', 'edicion', 'herramienta', 'modificar', 'escribir', 'transformar', 'parrafo', 'fuente', 'tipografia', 'limpiar', 'procesar', 'utilidad', 'automatizar', 'rapido', 'corregir'],
  'Apps/lorem-ipsum.html': ['lorem ipsum', 'generador', 'texto', 'relleno', 'dummy', 'text', 'placeholder', 'diseño', 'maquetacion', 'parrafos', 'palabras', 'latin', 'falso', 'crear', 'desarrollo', 'web', 'mockup', 'prototipo', 'plantilla', 'imprenta', 'editorial', 'grafico', 'interfaz', 'ui', 'ux', 'ejemplo', 'copiar', 'lineas', 'aleatorio', 'newspaper'],
  'Apps/text.html': ['fancy text', 'fuentes', 'letras', 'bonitas', 'estilos', 'decoracion', 'nicknames', 'apodos', 'juegos', 'redes sociales', 'instagram', 'tiktok', 'bio', 'personalizar', 'texto', 'cool', 'fonts', 'generator', 'generador', 'letras raras', 'unicode', 'cursiva', 'negrita', 'grotlesco', 'diseño', 'copiar', 'pegar', 'perfil', 'aesthetic', 'conversor'],
  'Apps/combos.html': ['combos', 'combinaciones', 'mezclar', 'texto', 'listas', 'permutaciones', 'generador', 'unir', 'concatenar', 'creador', 'herramienta', 'palabras', 'ideas', 'nombres', 'llaves', 'fuerza bruta', 'combinar', 'datos', 'matriz', 'variables', 'lineas', 'patrones', 'juntar', 'enlaces', 'urls', 'fórmulas', 'marketing', 'keywords', 'asociar', 'cruzar'],
  'Apps/aleatorio.html': ['ruleta', 'aleatoria', 'azar', 'suerte', 'sorteo', 'random', 'decidir', 'opciones', 'elegir', 'giro', 'rueda', 'ganador', 'nombres', 'juego', 'entretenimiento', 'rifa', 'toma de decisiones', 'casual', 'wheel', 'spinner', 'lucky', 'numeros', 'lista', 'personalizada', 'probabilidad', 'destino', 'diversion', 'ruleta de la suerte', 'alternativas', 'sacar'],
  'Apps/meme.html': ['meme', 'creador', 'generador', 'memes', 'imagenes', 'laugh', 'humor', 'chiste', 'risa', 'divertido', 'gracioso', 'texto', 'plantillas', 'templates', 'diseñar', 'editar', 'foto', 'personalizar', 'crear', 'momazos', 'momo', 'editor de fotos', 'redes sociales', 'compartir', 'descargar', 'comedia', 'ironia', 'sarcasmo', 'sticker', 'viral'],
  'Apps/tierlist.html': ['tierlist', 'ranking', 'clasificar', 'niveles', 'categorias', 'top', 'lista', 'creador', 'calificar', 'votar', 'favoritos', 'comparar', 'mejor', 'peor', 'personajes', 'juegos', 'anime', 'plantilla', 'personalizar', 'ordenar', 's', 'a', 'b', 'c', 'd', 'e', 'f', 'tier', 'list', 'ranking maker'],
  'Apps/estudio-ritmos.html': ['piano', 'ritmos', 'música', 'tutorial', 'guía', 'ayuda', 'soporte', 'aprender', 'notas', 'acordes', 'teclado', 'partitura', 'tempo', 'metrónomo', 'grabar', 'componer', 'melodía', 'solución', 'error', 'ajustes', 'configurar', 'clases', 'escalas', 'audio', 'pistas', 'MIDI', 'instrumentos', 'práctica', 'paso a paso', 'lecciones'],
  'Apps/quiz-studio.html': ['quiz', 'trivias', 'cuestionarios', 'preguntas', 'respuestas', 'crear', 'tutorial', 'guía', 'ayuda', 'soporte', 'aprender', 'puntuación', 'temporizador', 'evaluación', 'diseñar', 'compartir', 'resultados', 'solución', 'error', 'ajustes', 'configurar', 'banco de preguntas', 'multijugador', 'estadísticas', 'plantillas', 'opción múltiple', 'puntos', 'juego', 'paso a paso', 'lecciones'],
  'Apps/rosco.html': ['rosco', 'pasapalabra', 'letras', 'definiciones', 'juego', 'crear', 'tutorial', 'guía', 'ayuda', 'soporte', 'aprender', 'abecedario', 'temporizador', 'aciertos', 'errores', 'puntuación', 'diccionario', 'configurar', 'ajustes', 'solución', 'banco de palabras', 'rueda', 'paso a paso', 'reglas', 'modos de juego', 'multijugador', 'retos', 'tiempo', 'puntos', 'lecciones'],
  'Apps/noticias.html': ['noticias', 'creador', 'posts', 'redacción', 'artículos', 'prensa', 'blog', 'contenido', 'generador', 'periodismo', 'maquetación', 'titular', 'plantilla', 'edición', 'online', 'herramienta', 'publicar', 'difusión', 'medios', 'texto', 'diseño', 'redes-sociales', 'informativo', 'actualidad', 'escribir', 'formato', 'copiar', 'pegar', 'reportero', 'crónica', 'digital'],
  'Apps/tts.html': ['voz', 'texto', 'lector', 'audio', 'habla', 'narrador', 'locución', 'TTS', 'audio-lector', 'escuchar', 'pronunciación', 'online', 'herramienta', 'dictado', 'lectura', 'accesibilidad', 'mp3', 'convertir', 'artificial', 'sonido', 'entonación', 'reproducir', 'robot', 'sintetizador', 'automatizado', 'digital', 'generar', 'descargar', 'copiar', 'pegar', 'acento'],
  'Apps/craftpalette.html': ['minecraft', 'craftpalette', 'paleta', 'bloques', 'construccion', 'diseño', 'colores', 'combinar', 'texturas', 'builder', 'blocks', 'palette', 'mc', 'creativo', 'arquitectura', 'gama', 'tonos', 'esquema', 'herramienta', 'guia', 'ideas', 'juego', 'crafting', 'pixel art', 'degradados', 'armonia', 'visual', 'bloques minecraft', 'planificador', 'estilo'],
  'Apps/modchecker.html': ['minecraft', 'mods', 'compatibilidad', 'checker', 'verificar', 'errores', 'crash', 'forge', 'fabric', 'quilt', 'versiones', 'list', 'check', 'mc', 'modding', 'java', 'analisis', 'dependencias', 'conflictos', 'optifine', 'plugins', 'servidor', 'cliente', 'actualizacion', 'soporte', 'diagnostico', 'herramienta', 'juego', 'modpack', 'compatibles'],
  'Apps/conversor.html': ['conversor', 'convertir', 'unidades', 'unidades de medida', 'unidades de peso', 'unidades de longitud', 'volumen', 'masa', 'temperatura', 'celsius', 'fahrenheit', 'kilos', 'libras', 'gramos', 'kilometros', 'millas', 'litros', 'galones', 'conversion', 'transformar', 'equivalencia', 'calculo', 'sistema metrico', 'imperial', 'escala', 'magnitud', 'fisica', 'valores', 'unidades de tiempo', 'unidades de velocidad'],
  'Apps/base64.html': ['conversor', 'base64', 'imagen', 'codificar', 'decodificar', 'encoder', 'decoder', 'b64', 'texto', 'codigo', 'datos', 'dataurl', 'src', 'html', 'css', 'desarrollo', 'web', 'archivo', 'bytes', 'string', 'convertir', 'encriptar', 'binario', 'upload', 'cloud', 'programacion', 'formato', 'asset', 'optimizar', 'transformar'],
  'Apps/wingdings.html': ['Wingdings', 'traductor', 'traducción', 'conversor', 'descifrar', 'interpretación', 'símbolos', 'tipografía', 'fuentes', 'dingbats', 'glifos', 'signos', 'caracteres', 'texto', 'visual', 'gráficos', 'alfabeto', 'codificación', 'unicode', 'microsoft', 'webdings', 'código', 'secretos', 'oculto', 'mensajes', 'online', 'herramienta', 'generador', 'copiar', 'pegar', 'idiomas'],
  'Apps/binario.html': ['binario', 'traductor', 'conversor', 'código', 'texto', 'decimal', 'hexadecimal', 'ascii', 'traducción', 'números', 'bytes', 'bits', 'computación', 'informática', 'online', 'herramienta', 'descifrar', 'codificación', 'sistema', 'lenguaje', 'calculadora', 'descodificador', 'generador', 'interpretar', 'matemáticas', 'base2', 'secreto', 'copiar', 'pegar', 'cifrado', 'aprender'],
  'Apps/morse.html': ['morse', 'traductor', 'código', 'conversor', 'texto', 'telegrafía', 'símbolos', 'sonidos', 'puntos', 'rayas', 'traducción', 'descifrar', 'mensajes', 'SOS', 'alfabeto', 'comunicación', 'online', 'herramienta', 'auditivo', 'visual', 'secreto', 'descodificar', 'codificación', 'señales', 'aprender', 'transmitir', 'generador', 'copiar', 'pegar', 'clásico', 'militar'],
  'Apps/num-romanos.html': ['romanos', 'números', 'conversor', 'traductor', 'numeración', 'arábigos', 'decimal', 'letras', 'historia', 'matemáticas', 'calculadora', 'equivalencia', 'aprender', 'texto', 'online', 'herramienta', 'descifrar', 'siglos', 'fechas', 'reloj', 'antiguo', 'clásico', 'transformar', 'descodificar', 'alfabeto', 'generador', 'copiar', 'pegar', 'escuela', 'reglas', 'sistema'],
  'Apps/num-let.html': ['letras', 'números', 'conversor', 'traductor', 'escritura', 'ortografía', 'texto', 'pronunciación', 'cheques', 'facturas', 'finanzas', 'ortográfico', 'cardinales', 'lenguaje', 'español', 'gramática', 'online', 'herramienta', 'transcribir', 'redactar', 'contabilidad', 'palabras', 'cantidad', 'millon', 'generar', 'copiar', 'pegar', 'escuela', 'aprendizaje', 'moneda', 'lectura'],
  'Apps/material-you.html': ['material you', 'palette', 'colores', 'diseño', 'android', 'google', 'interfaz', 'ui', 'ux', 'personalizacion', 'temas', 'dinamico', 'hex', 'rgb', 'paleta de colores', 'estilo', 'sistema', 'css', 'variables', 'desrollo', 'generador', 'armonia', 'monet', 'wallpaper', 'extractor', 'diseñador', 'tokens', 'configuracion', 'visual', 'apariencia'],
  'Apps/icontest.html': ['iconos', 'galeria', 'lucide', 'font awesome', 'svg', 'vectores', 'imagenes', 'test', 'visualizador', 'catalogo', 'interfaz', 'ui', 'diseño', 'desarrollo web', 'layout', 'list', 'buscador', 'libreria', 'assets', 'simbolos', 'graficos', 'herramienta', 'frontend', 'clases', 'nombres', 'muestrario', 'revisar', 'pantalla', 'iconography', 'pack'],
  'Apps/appmaker.html': ['app maker', 'creador', 'aplicaciones', 'desarrollo', 'no code', 'constructor', 'builder', 'diseño', 'interfaz', 'herramientas', 'settings', 'prototipo', 'crear app', 'software', 'codigo', 'componentes', 'paneles', 'vistas', 'configuracion', 'personalizar', 'sistema', 'maquetador', 'drag and drop', 'entorno', 'ide', 'proyecto', 'editor', 'generador', 'utilidad', 'web app'],
  'Apps/consejos.html': ['ayuda', 'soporte', 'tutorial', 'guia', 'consejos', 'preguntas frecuentes', 'faq', 'solucion', 'error', 'configurar', 'aprender', 'manual', 'paso a paso', 'pantalla de inicio', 'ajustes', 'restaurar', 'copia de seguridad', 'problemas', 'actualizacion', 'comunidad', 'trucos', 'primeros pasos', 'personalizar', 'interfaz', 'widgets', 'iconos', 'herramientas', 'soporte tecnico', 'funciones', 'inicio rapido'],
  'labs.html': ['experimentos', 'beta', 'pruebas', 'homescreen', 'interno'],
  'games.html': ['juegos', 'gamecenter', 'neo', 'videojuegos', 'entretenimiento', 'arcade', 'consola', 'gamepad', 'gamer', 'diversion', 'ocio', 'play', 'gaming', 'retro', 'casual', 'oculto', 'hidden', 'hub', 'plataforma', 'catalogo', 'coleccion', 'online', 'browser games', 'minijuegos', 'partidas', 'puntuacion', 'records', 'habilidad', 'estrategia', 'accion'],
  'Apps/cursor-css.html': ['cursor', 'css', 'raton', 'mouse', 'puntero', 'pointer', 'personalizar', 'personalizacion', 'estilo', 'estilos', 'diseño', 'design', 'web', 'desarrollo', 'frontend', 'animacion', 'hover', 'efecto', 'efectos', 'cursor css', 'custom cursor', 'cursor personalizado', 'interfaz', 'interaccion', 'ui', 'ux'],
  'Apps/system-info.html': ['sistema', 'system', 'info', 'informacion', 'informacion del sistema', 'system info', 'hardware', 'software', 'ordenador', 'pc', 'computer', 'dispositivo', 'device', 'procesador', 'cpu', 'gpu', 'ram', 'memoria', 'almacenamiento', 'storage', 'disco', 'pantalla', 'resolucion', 'navegador', 'browser', 'sistema operativo', 'operating system', 'os', 'rendimiento', 'performance', 'especificaciones', 'specs', 'diagnostico', 'diagnostico del sistema', 'detalles del dispositivo']
};

const searchInput = document.getElementById('search');
const clearButton = document.getElementById('clear-search');
const categoryNav = document.getElementById('categories');
const results = document.getElementById('results');
const empty = document.getElementById('empty');
const resultCount = document.getElementById('result-count');
const catalogLabel = document.getElementById('catalog-label');
let selectedCategory = null;

const normalize = value => String(value || '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').trim();
const iconKey = value => String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
const iconNames = new Map(Object.keys(window.lucide?.icons || {}).map(name => [iconKey(name), name]));

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches;

function attachSpotlight(element) {
  if (!element || element.dataset.spotlightBound === 'true') return;
  element.dataset.spotlightBound = 'true';
  if (isCoarsePointer() || prefersReducedMotion()) return;

  element.addEventListener('pointermove', (event) => {
    const rect = element.getBoundingClientRect();
    element.style.setProperty('--mouse-x', `${(event.clientX - rect.left).toFixed(1)}px`);
    element.style.setProperty('--mouse-y', `${(event.clientY - rect.top).toFixed(1)}px`);
    element.classList.add('is-hovering');
  });

  element.addEventListener('pointerleave', () => {
    element.classList.remove('is-hovering');
  });
}

function makeIcon(name, className = '') {
  const key = iconNames.get(iconKey(name)) || iconNames.get('circlehelp');
  const icon = key && window.lucide.createElement(window.lucide.icons[key]);
  if (!icon) {
    const fallback = document.createElement('span');
    fallback.className = `icon-fallback ${className}`.trim();
    fallback.setAttribute('aria-hidden', 'true');
    return fallback;
  }
  icon.setAttribute('aria-hidden', 'true');
  if (className) icon.setAttribute('class', className);
  return icon;
}

function matchesSearch(app, categoryName, query) {
  if (!query) return true;
  const fields = [app.name, categoryName, ...(appKeywords[app.url] || [])].map(normalize);
  return query.split(/\s+/).every(word => fields.some(field => field.includes(word)));
}

function makeToolLink(app, categoryName = null) {
  const link = document.createElement('a');
  link.className = 'tool-link';
  link.setAttribute('href', `../${app.url}`);
  link.append(makeIcon(app.icon));

  const name = document.createElement('span');
  name.className = 'tool-name';
  name.textContent = app.name;
  link.append(name);

  if (categoryName) {
    const chip = document.createElement('span');
    chip.className = 'tool-chip';
    chip.textContent = categoryName;
    link.append(chip);
  }

  link.append(makeIcon('chevron-right', 'tool-arrow'));
  attachSpotlight(link);
  return link;
}

function makeCategory(category, apps) {
  const section = document.createElement('section');
  section.className = 'category-section';

  const header = document.createElement('div');
  header.className = 'category-title';

  const icon = document.createElement('span');
  icon.className = 'category-icon';
  icon.append(makeIcon(category.icon));

  const title = document.createElement('h2');
  title.textContent = category.name;

  const count = document.createElement('span');
  count.className = 'category-total';
  count.textContent = `${apps.length} ${apps.length === 1 ? 'herramienta' : 'herramientas'}`;

  header.append(icon, title, count);

  const list = document.createElement('ul');
  list.className = 'tool-list';
  apps.forEach(app => {
    const item = document.createElement('li');
    item.append(makeToolLink(app));
    list.append(item);
  });

  section.append(header, list);
  return section;
}

function renderCategories() {
  categoryNav.replaceChildren();
  [null, ...tools].forEach(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'category-button';
    button.textContent = category ? category.name : 'Todas';
    button.setAttribute('aria-pressed', String(category === selectedCategory));
    button.addEventListener('click', () => {
      selectedCategory = category;
      updateCategoryButtons();
      renderCatalog();
    });
    categoryNav.append(button);
  });
}

function updateCategoryButtons() {
  [...categoryNav.children].forEach((button, index) => {
    button.setAttribute('aria-pressed', String((index ? tools[index - 1] : null) === selectedCategory));
  });
}

function renderCatalog() {
  const query = normalize(searchInput.value);
  const fragment = document.createDocumentFragment();
  let total = 0;

  if (query) {
    // Búsqueda universal: lista única con chip de categoría junto al nombre
    const sourceCategories = selectedCategory
      ? [selectedCategory]
      : [...tools, { name: 'Carpetas ocultas', icon: 'folder-lock', apps: hiddenApps }];

    const list = document.createElement('ul');
    list.className = 'tool-list is-universal';

    sourceCategories.forEach(category => {
      (category.apps || [])
        .filter(app => matchesSearch(app, category.name, query))
        .forEach(app => {
          total++;
          const item = document.createElement('li');
          item.append(makeToolLink(app, category.name));
          list.append(item);
        });
    });

    if (total > 0) fragment.append(list);
    if (catalogLabel) catalogLabel.textContent = 'Resultados de búsqueda';
  } else {
    // Sin búsqueda: vista por categorías
    const categories = selectedCategory ? [selectedCategory] : [...tools];
    categories.forEach(category => {
      const apps = category.apps || [];
      if (!apps.length) return;
      total += apps.length;
      fragment.append(makeCategory(category, apps));
    });
    if (catalogLabel) catalogLabel.textContent = selectedCategory ? selectedCategory.name : 'Catálogo';
  }

  results.replaceChildren(fragment);
  resultCount.textContent = `${total} ${total === 1 ? 'herramienta' : 'herramientas'}`;
  clearButton.hidden = !searchInput.value;
  empty.hidden = total !== 0;
}

function resetSearch() {
  searchInput.value = '';
  selectedCategory = null;
  updateCategoryButtons();
  renderCatalog();
  searchInput.focus();
}

function initNewsCarousel() {
  const carousel = document.getElementById('news-carousel');
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll('.news-slide')];
  const dots = [...carousel.querySelectorAll('.news-dot')];
  const prevBtn = document.getElementById('news-prev');
  const nextBtn = document.getElementById('news-next');
  if (slides.length < 2) return;

  let current = 0;
  let timer = null;
  const intervalMs = 5500;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  function startAuto() {
    if (prefersReducedMotion()) return;
    stopAuto();
    timer = setInterval(() => showSlide(current + 1), intervalMs);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  prevBtn?.addEventListener('click', () => {
    showSlide(current - 1);
    startAuto();
  });

  nextBtn?.addEventListener('click', () => {
    showSlide(current + 1);
    startAuto();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      showSlide(index);
      startAuto();
    });
  });

  carousel.addEventListener('pointerenter', stopAuto);
  carousel.addEventListener('pointerleave', startAuto);

  startAuto();
}

document.querySelectorAll('[data-lucide]').forEach(element => element.replaceWith(makeIcon(element.dataset.lucide)));
searchInput.addEventListener('input', renderCatalog);
clearButton.addEventListener('click', () => {
  searchInput.value = '';
  renderCatalog();
  searchInput.focus();
});
document.getElementById('reset').addEventListener('click', resetSearch);

initNewsCarousel();
renderCategories();
renderCatalog();