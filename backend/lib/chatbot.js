const knowledge = [
  {
    keys: ['precio', 'costo', 'cuanto', 'cotiz', 'presupuesto'],
    reply:
      'El precio depende del alcance, tecnologías y plazo. En CotizApp eliges tipo de proyecto, funcionalidades y tiempo; el estimado se calcula con tarifas base y ajustes por complejidad.',
  },
  {
    keys: ['tiempo', 'plazo', 'entrega', 'cuando'],
    reply:
      'Los plazos típicos van de semanas a meses según MVP vs producto completo. Factores: diseño, integraciones, pruebas y revisiones. Un cronograma realista incluye buffer para cambios.',
  },
  {
    keys: ['mvp', 'minimo', 'viable'],
    reply:
      'Un MVP concentra lo esencial para validar con usuarios reales: menos alcance, más velocidad y costo controlado. Luego se iterá según feedback.',
  },
  {
    keys: ['mantenimiento', 'soporte', 'hosting', 'servidor'],
    reply:
      'Tras el lanzamiento suelen existir costos de hosting, dominio, SSL, backups y actualizaciones de seguridad. El mantenimiento evolutivo (nuevas funciones) se cotiza aparte.',
  },
  {
    keys: ['seguridad', 'datos', 'privacidad', 'gdpr'],
    reply:
      'En desarrollo se consideran autenticación segura, HTTPS, validación de datos y buenas prácticas OWASP. Según el dominio (salud, pagos) pueden aplicarse normativas adicionales.',
  },
  {
    keys: ['movil', 'app', 'ios', 'android'],
    reply:
      'Las apps nativas o multiplataforma implican tiendas (Apple/Google), permisos, notificaciones y pruebas en dispositivos. A veces un PWA es suficiente para el primer paso.',
  },
  {
    keys: ['web', 'sitio', 'frontend', 'backend'],
    reply:
      'Un sitio o app web combina interfaz (HTML/CSS/JS o frameworks), servidor/API y base de datos. La complejidad crece con login, paneles, pagos e integraciones.',
  },
  {
    keys: ['ia', 'chatbot', 'inteligencia'],
    reply:
      'Soluciones con IA pueden usar modelos propios o APIs; hay que definir datos de entrenamiento, privacidad, costos por token y supervisión humana cuando sea crítico.',
  },
];

const defaultReply =
  'El desarrollo de software implica definir requisitos, diseño, implementación, pruebas y despliegue. Puedes preguntar por plazos, costos, MVP, seguridad o apps móviles y te oriento con más detalle.';

export function replyChatbot(message) {
  const t = message.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  for (const k of knowledge) {
    if (k.keys.some((w) => t.includes(w))) return k.reply;
  }
  return defaultReply;
}
