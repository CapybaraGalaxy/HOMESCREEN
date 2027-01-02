const DEFAULT_APP_IMAGE = '../Media/og.png';

const CARD_IMAGE_FOLDERS = {
  unique: 'Unique',
  screenshot: 'Screenshot',
  standard: 'Standard'
};
const CARD_IMAGE_FALLBACKS = {
  unique: ['unique', 'screenshot', 'standard'],
  screenshot: ['screenshot', 'unique', 'standard'],
  standard: ['standard', 'unique', 'screenshot']
};

const appImages = {
  'Apps/countdown.html': {
    standard: '../Media/Apps/Standard/countdown.png'
  }
};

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
const viewToggle = document.getElementById('view-toggle');
const viewIndicator = document.getElementById('view-indicator');
const viewListBtn = document.getElementById('view-list');
const viewCardsBtn = document.getElementById('view-cards');
const settingsOpenBtn = document.getElementById('settings-open');
const settingsDialog = document.getElementById('settings-dialog');
const settingsCloseBtn = document.getElementById('settings-close');
const themeDropdown = document.getElementById('theme-dropdown');
const themeSelect = document.getElementById('theme-select');
const themeOptionsMenu = document.getElementById('theme-options');
const themeOptions = document.querySelectorAll('#theme-options [data-value]');
const themeSelectValue = document.getElementById('theme-select-value');
const cardImageModeInputs = document.querySelectorAll('input[name="card-image-mode"]');
const invertCardImagesInput = document.getElementById('invert-card-images');
const disableBlurInput = document.getElementById('disable-blur');

let selectedCategory = null;
let footerCatalogFilter = null;
let viewMode = 'list'; // 'list' | 'cards'
let viewTransitioning = false;
let queuedViewMode = null;
let themeMode = 'system'; // 'system' | 'light' | 'dark'
let cardImageMode = 'unique';
let invertCardImages = false;
let disableBlurPreference = null;

function hasLimitedResources() {
  return (Number.isFinite(navigator.deviceMemory) && navigator.deviceMemory <= 2) ||
    (Number.isFinite(navigator.hardwareConcurrency) && navigator.hardwareConcurrency <= 2);
}

const autoDisableBlur = hasLimitedResources();

try {
  const savedView = localStorage.getItem('hs-neo-view');
  if (savedView === 'list' || savedView === 'cards') viewMode = savedView;
  const savedTheme = localStorage.getItem('hs-neo-theme');
  if (savedTheme === 'system' || savedTheme === 'light' || savedTheme === 'dark') themeMode = savedTheme;
  const savedCardImageMode = localStorage.getItem('hs-neo-card-image-mode');
  if (Object.prototype.hasOwnProperty.call(CARD_IMAGE_FOLDERS, savedCardImageMode)) {
    cardImageMode = savedCardImageMode;
  }
  invertCardImages = localStorage.getItem('hs-neo-invert-card-images') === 'true';
  const savedBlurPreference = localStorage.getItem('hs-neo-disable-blur');
  if (savedBlurPreference === 'true' || savedBlurPreference === 'false') {
    disableBlurPreference = savedBlurPreference === 'true';
  }
} catch (_) {}

let blurDisabled = disableBlurPreference === null ? autoDisableBlur : disableBlurPreference;

const normalize = value => String(value || '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').trim();
const iconKey = value => String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
const iconNames = new Map(Object.keys(window.lucide?.icons || {}).map(name => [iconKey(name), name]));

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches;

function getAppImageCandidates(app) {
  const appFile = app.url.split('/').pop().replace(/\.[^.]+$/, '');
  const configuredImages = appImages[app.url] || {};
  const imagePaths = CARD_IMAGE_FALLBACKS[cardImageMode].map(mode =>
    configuredImages[mode] || `../Media/Apps/${CARD_IMAGE_FOLDERS[mode]}/${appFile}.png`
  );
  return [...new Set([app.image, ...imagePaths, DEFAULT_APP_IMAGE].filter(Boolean))];
}

function loadCardImage(image, app) {
  const candidates = getAppImageCandidates(app);
  let candidateIndex = 0;

  image.onerror = () => {
    candidateIndex += 1;
    if (candidateIndex < candidates.length) {
      image.src = candidates[candidateIndex];
    } else {
      image.onerror = null;
    }
  };
  image.src = candidates[candidateIndex];
}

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

function makeToolItem(app, category = null) {
  if (viewMode === 'cards') {
    const card = document.createElement('a');
    card.className = 'tool-card';
    card.setAttribute('href', `../${app.url}`);

    const media = document.createElement('div');
    media.className = 'tool-card-media';
    const img = document.createElement('img');
    img.alt = app.name;
    img.loading = 'lazy';
    loadCardImage(img, app);
    media.append(img);

    const body = document.createElement('div');
    body.className = 'tool-card-body';

    const title = document.createElement('span');
    title.className = 'tool-card-title';
    title.textContent = app.name;

    const content = document.createElement('div');
    content.className = 'tool-card-main';
    content.append(makeIcon(app.icon), title, makeIcon('chevron-right', 'tool-arrow'));
    body.append(content);

    if (category) {
      const chip = document.createElement('span');
      chip.className = 'tool-chip';
      const label = document.createElement('span');
      label.className = 'tool-chip-label';
      label.textContent = category.name;
      chip.append(makeIcon(category.icon), label);
      body.append(chip);
    }

    card.append(media, body);
    attachSpotlight(card);
    return card;
  }

  const link = document.createElement('a');
  link.className = 'tool-link';
  link.setAttribute('href', `../${app.url}`);
  link.append(makeIcon(app.icon));

  const name = document.createElement('span');
  name.className = 'tool-name';
  name.textContent = app.name;
  link.append(name);

  if (category) {
    const chip = document.createElement('span');
    chip.className = 'tool-chip';
    chip.append(makeIcon(category.icon), document.createTextNode(category.name));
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

  const content = document.createElement('div');
  content.className = 'category-content';
  content.id = `category-content-${tools.indexOf(category)}`;

  const contentInner = document.createElement('div');
  contentInner.className = 'category-content-inner';

  const list = document.createElement('ul');
  list.className = viewMode === 'cards' ? 'tool-list is-cards' : 'tool-list';
  apps.forEach(app => {
    const item = document.createElement('li');
    item.append(makeToolItem(app));
    list.append(item);
  });

  contentInner.append(list);
  content.append(contentInner);

  const collapseButton = document.createElement('button');
  collapseButton.type = 'button';
  collapseButton.className = 'category-collapse';
  collapseButton.setAttribute('aria-expanded', 'true');
  collapseButton.setAttribute('aria-controls', content.id);
  collapseButton.setAttribute('aria-label', `Contraer categoría ${category.name}`);
  collapseButton.title = `Contraer categoría ${category.name}`;
  collapseButton.append(makeIcon('chevron-down'));
  collapseButton.addEventListener('click', () => {
    const expanded = collapseButton.getAttribute('aria-expanded') !== 'true';
    section.classList.toggle('is-collapsed', !expanded);
    content.inert = !expanded;
    collapseButton.setAttribute('aria-expanded', String(expanded));
    const label = `${expanded ? 'Contraer' : 'Expandir'} categoría ${category.name}`;
    collapseButton.setAttribute('aria-label', label);
    collapseButton.title = label;
  });

  header.append(icon, title, count, collapseButton);
  section.append(header, content);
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
      footerCatalogFilter = null;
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
    footerCatalogFilter = null;
    const sourceCategories = selectedCategory
      ? [selectedCategory]
      : [...tools, { name: 'Carpetas ocultas', icon: 'folder-lock', apps: hiddenApps }];

    const list = document.createElement('ul');
    list.className = viewMode === 'cards' ? 'tool-list is-universal is-cards' : 'tool-list is-universal';

    sourceCategories.forEach(category => {
      (category.apps || [])
        .filter(app => matchesSearch(app, category.name, query))
        .forEach(app => {
          total++;
          const item = document.createElement('li');
          item.append(makeToolItem(app, category));
          list.append(item);
        });
    });

    if (total > 0) fragment.append(list);
    if (catalogLabel) catalogLabel.textContent = 'Resultados de búsqueda';
  } else if (footerCatalogFilter === 'applications') {
    const applicationNames = new Set(['Entretenimiento', 'Minecraft', 'Sistema y desarrollo']);
    tools.filter(category => applicationNames.has(category.name)).forEach(category => {
      const apps = category.apps || [];
      if (!apps.length) return;
      total += apps.length;
      fragment.append(makeCategory(category, apps));
    });
    catalogLabel.textContent = 'Aplicaciones';
  } else if (footerCatalogFilter === 'tools') {
    const applicationNames = new Set(['Entretenimiento', 'Minecraft', 'Sistema y desarrollo']);
    tools.filter(category => !applicationNames.has(category.name)).forEach(category => {
      const apps = category.apps || [];
      if (!apps.length) return;
      total += apps.length;
      fragment.append(makeCategory(category, apps));
    });
    catalogLabel.textContent = 'Herramientas';
  } else {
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

function updateViewToggle(mode) {
  const isCards = mode === 'cards';
  viewListBtn?.classList.toggle('is-active', !isCards);
  viewListBtn?.setAttribute('aria-pressed', String(!isCards));
  viewCardsBtn?.classList.toggle('is-active', isCards);
  viewCardsBtn?.setAttribute('aria-pressed', String(isCards));

  const activeButton = isCards ? viewCardsBtn : viewListBtn;
  if (!viewToggle || !viewIndicator || !activeButton) return;

  const toggleRect = viewToggle.getBoundingClientRect();
  const buttonRect = activeButton.getBoundingClientRect();
  viewIndicator.style.width = `${buttonRect.width}px`;
  viewIndicator.style.height = `${buttonRect.height}px`;
  viewIndicator.style.top = `${buttonRect.top - toggleRect.top - viewToggle.clientTop}px`;
  viewIndicator.style.transform = `translateX(${buttonRect.left - toggleRect.left - viewToggle.clientLeft}px)`;
  viewToggle.classList.add('is-ready');
}

function setViewMode(mode) {
  const nextMode = mode === 'cards' ? 'cards' : 'list';
  const currentRequest = viewTransitioning ? queuedViewMode : viewMode;
  if (nextMode === currentRequest) return;

  viewToggle?.classList.add('is-interactive');
  queuedViewMode = nextMode;
  updateViewToggle(nextMode);
  try {
    localStorage.setItem('hs-neo-view', nextMode);
  } catch (_) {}

  if (viewTransitioning) return;

  if (prefersReducedMotion() || typeof results.animate !== 'function') {
    viewMode = nextMode;
    queuedViewMode = null;
    updateViewToggle(viewMode);
    renderCatalog();
    return;
  }

  viewTransitioning = true;
  const fadeOut = results.animate(
    [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.985)' }],
    { duration: 150, easing: 'cubic-bezier(.16, 1, .3, 1)' }
  );
  fadeOut.onfinish = () => {
    const modeAfterFade = queuedViewMode ?? viewMode;
    queuedViewMode = null;
    if (modeAfterFade !== viewMode) {
      viewMode = modeAfterFade;
      renderCatalog();
    }

    const fadeIn = results.animate(
      [{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 260, easing: 'cubic-bezier(.34, 1.56, .64, 1)' }
    );
    fadeIn.onfinish = () => {
      viewTransitioning = false;
      const requestedMode = queuedViewMode;
      queuedViewMode = null;
      if (requestedMode !== null && requestedMode !== viewMode) {
        setViewMode(requestedMode);
      } else {
        updateViewToggle(viewMode);
      }
    };
  };
}

function applyTheme(mode) {
  themeMode = mode;
  if (mode === 'light' || mode === 'dark') {
    document.documentElement.dataset.theme = mode;
  } else {
    delete document.documentElement.dataset.theme;
  }

  try {
    localStorage.setItem('hs-neo-theme', mode);
  } catch (_) {}

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const isLightEffective =
    mode === 'light' ||
    (mode === 'system' && window.matchMedia('(prefers-color-scheme: light)').matches);
  if (metaTheme) metaTheme.setAttribute('content', isLightEffective ? '#f5f5f7' : '#000000');
  const selectedOption = [...themeOptions].find(option => option.dataset.value === mode);
  if (themeSelectValue && selectedOption) {
    themeSelectValue.textContent = selectedOption.querySelector('span')?.textContent || '';
  }
  themeOptions.forEach(option => {
    const selected = option.dataset.value === mode;
    option.classList.toggle('selected', selected);
    option.setAttribute('aria-selected', String(selected));
  });
}

function applyCardImageMode(mode) {
  if (!Object.prototype.hasOwnProperty.call(CARD_IMAGE_FOLDERS, mode)) return;
  cardImageMode = mode;

  try {
    localStorage.setItem('hs-neo-card-image-mode', cardImageMode);
  } catch (_) {}

  syncCardImageModeInputs();
  if (viewMode === 'cards') renderCatalog();
}

function syncCardImageModeInputs() {
  cardImageModeInputs.forEach(input => {
    input.checked = input.value === cardImageMode;
    input.closest('.settings-option')?.classList.toggle('is-selected', input.checked);
  });
}

function applyCardImageInvert(enabled) {
  invertCardImages = enabled;
  if (invertCardImages) {
    document.documentElement.dataset.invertCardImages = 'true';
  } else {
    delete document.documentElement.dataset.invertCardImages;
  }

  try {
    localStorage.setItem('hs-neo-invert-card-images', String(invertCardImages));
  } catch (_) {}

  if (invertCardImagesInput) invertCardImagesInput.checked = invertCardImages;
}

function syncBlurPreference() {
  blurDisabled = disableBlurPreference === null ? autoDisableBlur : disableBlurPreference;
  if (blurDisabled) {
    document.documentElement.dataset.disableBlur = 'true';
  } else {
    delete document.documentElement.dataset.disableBlur;
  }
  if (disableBlurInput) disableBlurInput.checked = blurDisabled;
}

function applyBlurPreference(disabled) {
  disableBlurPreference = disabled;
  try {
    localStorage.setItem('hs-neo-disable-blur', String(disabled));
  } catch (_) {}
  syncBlurPreference();
}

function setThemeDropdownOpen(isOpen, returnFocus = false) {
  if (!themeDropdown || !themeSelect || !themeOptionsMenu) return;
  themeDropdown.classList.toggle('active', isOpen);
  themeSelect.setAttribute('aria-expanded', String(isOpen));
  themeOptionsMenu.setAttribute('aria-hidden', String(!isOpen));
  themeOptionsMenu.inert = !isOpen;

  if (isOpen) {
    requestAnimationFrame(() => {
      const selectedOption = [...themeOptions].find(option => option.getAttribute('aria-selected') === 'true');
      selectedOption?.focus();
    });
  } else if (returnFocus) {
    themeSelect.focus();
  }
}

function openSettingsDialog() {
  if (!settingsDialog || settingsDialog.open) return;
  settingsDialog.showModal();
  requestAnimationFrame(() => {
    if (settingsDialog.open && !settingsDialog.classList.contains('is-closing')) {
      settingsDialog.classList.add('is-visible');
    }
  });
}

function closeSettingsDialog() {
  if (!settingsDialog?.open || settingsDialog.classList.contains('is-closing')) return;
  setThemeDropdownOpen(false);
  if (prefersReducedMotion()) {
    settingsDialog.close();
    settingsDialog.classList.remove('is-visible', 'is-closing');
    return;
  }

  settingsDialog.classList.remove('is-visible');
  settingsDialog.classList.add('is-closing');

  let closeTimer;
  const finishClose = () => {
    if (!settingsDialog.open) return;
    settingsDialog.removeEventListener('animationend', handleAnimationEnd);
    window.clearTimeout(closeTimer);
    settingsDialog.close();
    settingsDialog.classList.remove('is-visible', 'is-closing');
  };
  const handleAnimationEnd = event => {
    if (event.target === settingsDialog && event.animationName === 'settings-dialog-out') {
      finishClose();
    }
  };

  settingsDialog.addEventListener('animationend', handleAnimationEnd);
  closeTimer = window.setTimeout(finishClose, 600);
}

function initSettings() {
  applyTheme(themeMode);
  syncCardImageModeInputs();
  applyCardImageInvert(invertCardImages);
  syncBlurPreference();

  settingsOpenBtn?.addEventListener('click', openSettingsDialog);
  settingsCloseBtn?.addEventListener('click', closeSettingsDialog);
  settingsDialog?.addEventListener('click', event => {
    if (event.target === settingsDialog) closeSettingsDialog();
  });
  settingsDialog?.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (themeDropdown?.classList.contains('active')) {
        setThemeDropdownOpen(false, true);
      } else {
        closeSettingsDialog();
      }
    }
  });
  settingsDialog?.addEventListener('cancel', event => {
    event.preventDefault();
    if (themeDropdown?.classList.contains('active')) {
      setThemeDropdownOpen(false, true);
    } else {
      closeSettingsDialog();
    }
  });
  themeSelect?.addEventListener('click', () => {
    setThemeDropdownOpen(!themeDropdown?.classList.contains('active'));
  });
  themeSelect?.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setThemeDropdownOpen(true);
    }
  });
  themeOptions.forEach((option, index) => {
    option.addEventListener('click', () => {
      applyTheme(option.dataset.value);
      setThemeDropdownOpen(false, true);
    });
    option.addEventListener('keydown', event => {
      if (event.key === 'Tab') {
        setThemeDropdownOpen(false);
        return;
      }

      let nextIndex = index;
      if (event.key === 'ArrowDown') nextIndex = (index + 1) % themeOptions.length;
      else if (event.key === 'ArrowUp') nextIndex = (index - 1 + themeOptions.length) % themeOptions.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = themeOptions.length - 1;
      else return;

      event.preventDefault();
      themeOptions[nextIndex].focus();
    });
  });
  document.addEventListener('click', event => {
    if (themeDropdown?.classList.contains('active') && !themeDropdown.contains(event.target)) {
      setThemeDropdownOpen(false);
    }
  });
  cardImageModeInputs.forEach(input => {
    input.addEventListener('change', () => {
      if (input.checked) applyCardImageMode(input.value);
    });
  });
  invertCardImagesInput?.addEventListener('change', () => {
    applyCardImageInvert(invertCardImagesInput.checked);
  });
  disableBlurInput?.addEventListener('change', () => {
    applyBlurPreference(disableBlurInput.checked);
  });

  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
    if (themeMode === 'system') applyTheme('system');
  });
}

const storeWarningModal = document.getElementById('store-warning-modal');
const storeWarningBackdrop = document.getElementById('store-warning-backdrop');
const storeWarningCancel = document.getElementById('store-warning-cancel');
const storeWarningContinue = document.getElementById('store-warning-continue');
let pendingStoreUrl = null;
let storeWarningPreviousFocus = null;

function openStoreWarning(url) {
  if (!storeWarningModal || !storeWarningBackdrop) return;
  pendingStoreUrl = url;
  storeWarningPreviousFocus = document.activeElement;
  storeWarningModal.hidden = false;
  storeWarningBackdrop.classList.add('active');
  storeWarningBackdrop.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    storeWarningModal.classList.add('active');
    storeWarningCancel?.focus();
  });
  if (window.lucide) lucide.createIcons();
}

function closeStoreWarning() {
  if (!storeWarningModal || !storeWarningBackdrop) return;
  storeWarningModal.classList.remove('active');
  storeWarningBackdrop.classList.remove('active');
  storeWarningBackdrop.setAttribute('aria-hidden', 'true');
  pendingStoreUrl = null;
  window.setTimeout(() => {
    storeWarningModal.hidden = true;
    storeWarningPreviousFocus?.focus();
  }, prefersReducedMotion() ? 0 : 220);
}

document.querySelectorAll('.store-warning-link').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    openStoreWarning(link.dataset.storeUrl);
  });
});

storeWarningCancel?.addEventListener('click', closeStoreWarning);
storeWarningContinue?.addEventListener('click', () => {
  const url = pendingStoreUrl;
  closeStoreWarning();
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
});
storeWarningBackdrop?.addEventListener('click', closeStoreWarning);
storeWarningModal?.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeStoreWarning();
  }
  if (event.key !== 'Tab') return;
  const actions = [...storeWarningModal.querySelectorAll('button')];
  const firstAction = actions[0];
  const lastAction = actions[actions.length - 1];
  if (event.shiftKey && document.activeElement === firstAction) {
    event.preventDefault();
    lastAction.focus();
  } else if (!event.shiftKey && document.activeElement === lastAction) {
    event.preventDefault();
    firstAction.focus();
  }
});

document.getElementById('footer-settings-open')?.addEventListener('click', openSettingsDialog);

document.getElementById('footer-applications')?.addEventListener('click', event => {
  event.preventDefault();
  searchInput.value = '';
  selectedCategory = null;
  footerCatalogFilter = 'applications';
  updateCategoryButtons();
  renderCatalog();
  document.getElementById('catalogo')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
});

document.getElementById('footer-tools')?.addEventListener('click', event => {
  event.preventDefault();
  searchInput.value = '';
  selectedCategory = null;
  footerCatalogFilter = 'tools';
  updateCategoryButtons();
  renderCatalog();
  document.getElementById('catalogo')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
});

function resetSearch() {
  searchInput.value = '';
  footerCatalogFilter = null;
  selectedCategory = null;
  updateCategoryButtons();
  renderCatalog();
  searchInput.focus();
}

function initNewsCarousel() {
  const carousel = document.getElementById('news-carousel');
  if (!carousel) return;

  const viewport = carousel.querySelector('.news-viewport');
  const collapsible = document.getElementById('news-collapsible');
  const dotsContainer = document.getElementById('news-dots');
  const prevBtn = document.getElementById('news-prev');
  const nextBtn = document.getElementById('news-next');
  const compactBtn = document.getElementById('news-toggle-compact');
  const slides = viewport ? [...viewport.querySelectorAll('.news-slide')] : [];
  const count = slides.length;

  if (count === 0) {
    carousel.hidden = true;
    return;
  }
  carousel.hidden = false;

  if (collapsible && !collapsible.querySelector('.news-collapsible-inner')) {
    const inner = document.createElement('div');
    inner.className = 'news-collapsible-inner';
    while (collapsible.firstChild) {
      inner.append(collapsible.firstChild);
    }
    collapsible.append(inner);
  }

  let isCompact = false;
  try {
    isCompact = localStorage.getItem('hs-neo-news-compact') === 'true';
  } catch (_) {}

  function setCompactState(compact, animate = true) {
    if (!animate) carousel.classList.add('is-initializing');
    isCompact = compact;
    carousel.classList.toggle('is-compact', isCompact);
    try {
      localStorage.setItem('hs-neo-news-compact', String(isCompact));
    } catch (_) {}

    if (compactBtn) {
      compactBtn.setAttribute('aria-expanded', String(!isCompact));
      const label = isCompact ? 'Expandir menú de noticias' : 'Compactar menú de noticias';
      compactBtn.setAttribute('aria-label', label);
      compactBtn.setAttribute('title', label);
      const currentIcon = compactBtn.querySelector('svg, .icon-fallback');
      const nextIcon = makeIcon(isCompact ? 'chevron-down' : 'x');
      if (currentIcon) currentIcon.replaceWith(nextIcon);
    }

    if (isCompact) {
      stopAuto();
    } else if (count > 1) {
      restartProgress();
      startAuto();
    }
    if (!animate) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        carousel.classList.remove('is-initializing');
      }));
    }
  }

  compactBtn?.addEventListener('click', () => {
    setCompactState(!isCompact);
  });

  if (count === 1) {
    if (prevBtn) prevBtn.hidden = true;
    if (nextBtn) nextBtn.hidden = true;
    if (dotsContainer) dotsContainer.hidden = true;
    slides[0].classList.add('is-active');
    slides[0].setAttribute('aria-hidden', 'false');
    setCompactState(isCompact, false);
    return;
  }

  if (prevBtn) prevBtn.hidden = false;
  if (nextBtn) nextBtn.hidden = false;
  if (dotsContainer) {
    dotsContainer.hidden = false;
    dotsContainer.replaceChildren();
  }

  const dots = [];
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'news-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Noticia ${i + 1}`);
    dot.setAttribute('aria-selected', String(i === 0));
    const fill = document.createElement('span');
    fill.className = 'news-dot-fill';
    fill.setAttribute('aria-hidden', 'true');
    dot.append(fill);
    dot.addEventListener('click', () => {
      const dir = i > current ? 1 : -1;
      showSlide(i, dir);
      startAuto();
    });
    dotsContainer?.append(dot);
    dots.push(dot);
  }

  let current = 0;
  let timer = null;
  let transitionCleanup = null;
  const intervalMs = 10000;

  const animClasses = [
    'is-entering-from-next',
    'is-entering-from-prev',
    'is-leaving-to-next',
    'is-leaving-to-prev'
  ];

  function clearSlideAnimClasses(slide) {
    slide.classList.remove(...animClasses);
  }

  function restartProgress() {
    dots.forEach((dot, idx) => {
      const active = idx === current;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
      const fill = dot.querySelector('.news-dot-fill');
      if (fill) {
        fill.style.animation = 'none';
        void fill.offsetWidth;
        fill.style.animation = '';
      }
    });
  }

  function showSlide(targetIndex, direction = 1) {
    const nextIndex = (targetIndex + count) % count;
    if (nextIndex === current && slides[current].classList.contains('is-active')) {
      restartProgress();
      return;
    }

    const prevSlide = slides[current];
    const nextSlide = slides[nextIndex];
    const dir = direction >= 0 ? 1 : -1;

    if (transitionCleanup) {
      clearTimeout(transitionCleanup);
      transitionCleanup = null;
    }

    slides.forEach(s => {
      clearSlideAnimClasses(s);
      if (s !== prevSlide && s !== nextSlide) {
        s.classList.remove('is-active');
        s.setAttribute('aria-hidden', 'true');
      }
    });

    if (prevSlide && prevSlide !== nextSlide) {
      prevSlide.classList.remove('is-active');
      prevSlide.classList.add(dir > 0 ? 'is-leaving-to-next' : 'is-leaving-to-prev');
      prevSlide.setAttribute('aria-hidden', 'true');
    }

    nextSlide.classList.remove('is-active');
    nextSlide.classList.add(dir > 0 ? 'is-entering-from-next' : 'is-entering-from-prev');
    nextSlide.setAttribute('aria-hidden', 'false');

    void nextSlide.offsetWidth;

    nextSlide.classList.remove('is-entering-from-next', 'is-entering-from-prev');
    nextSlide.classList.add('is-active');

    current = nextIndex;
    restartProgress();

    transitionCleanup = setTimeout(() => {
      slides.forEach(s => clearSlideAnimClasses(s));
      transitionCleanup = null;
    }, 760);
  }

  function startAuto() {
    if (prefersReducedMotion() || isCompact) return;
    stopAuto();
    timer = setInterval(() => showSlide(current + 1, 1), intervalMs);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  prevBtn?.addEventListener('click', () => {
    showSlide(current - 1, -1);
    startAuto();
  });

  nextBtn?.addEventListener('click', () => {
    showSlide(current + 1, 1);
    startAuto();
  });

  carousel.addEventListener('pointerenter', () => {
    carousel.classList.add('is-paused');
    stopAuto();
  });

  carousel.addEventListener('pointerleave', () => {
    carousel.classList.remove('is-paused');
    if (!isCompact) {
      restartProgress();
      startAuto();
    }
  });

  slides[0].classList.add('is-active');
  slides[0].setAttribute('aria-hidden', 'false');
  setCompactState(isCompact, false);
}

document.querySelectorAll('[data-lucide]').forEach(element => element.replaceWith(makeIcon(element.dataset.lucide)));
initSettings();

viewListBtn?.addEventListener('click', () => setViewMode('list'));
viewCardsBtn?.addEventListener('click', () => setViewMode('cards'));

searchInput.addEventListener('input', renderCatalog);
clearButton.addEventListener('click', () => {
  searchInput.value = '';
  renderCatalog();
  searchInput.focus();
});
document.getElementById('reset').addEventListener('click', resetSearch);

initNewsCarousel();
renderCategories();
updateViewToggle(viewMode);
renderCatalog();
window.addEventListener('resize', () => updateViewToggle(queuedViewMode ?? viewMode));
document.fonts?.ready.then(() => updateViewToggle(queuedViewMode ?? viewMode));