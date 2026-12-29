// Mapa del pie: todas las páginas propias de la web, agrupadas por lo que busca quien llega al final.
// Las guías y los artículos van por su portada. tests/footer.test.mjs avisa si se publica una página y falta aquí.
export type FooterGroup = { title: string; links: [label: string, href: string][] };

const services: FooterGroup = { title: 'Servicios', links: [
  ['Todos los servicios', '/servicios/'],
  ['Auditoría de cuenta', '/servicios/auditoria-de-cuenta/'],
  ['Gestión de cuenta', '/servicios/gestion-de-cuenta/'],
  ['PPC y Amazon Ads', '/servicios/gestion-de-ppc/'],
  ['Optimización de listings', '/servicios/optimizacion-de-listados/'],
  ['Imágenes para Amazon', '/servicios/imagenes-para-amazon/'],
  ['Lanzamiento de marca', '/servicios/lanzamiento-marca-privada-amazon/'],
  ['Expansión en Europa', '/servicios/expansion-amazon-europa/'],
  ['Formación para equipos', '/servicios/formacion-amazon-empresas/'],
  ['Consultoría Amazon', '/consultoria-amazon/'],
] };

const situations: FooterGroup = { title: 'Según tu caso', links: [
  ['Suplementos', '/agencia-amazon/suplementos/'],
  ['Parafarmacia y laboratorios', '/agencia-amazon/parafarmacia-laboratorios/'],
  ['Marcas consolidadas', '/agencia-amazon/fabricantes-y-marcas-consolidadas/'],
  ['Marcas con pocos productos', '/agencia-amazon/marcas-con-pocos-productos/'],
  ['Caída de ventas', '/agencia-amazon/caida-de-ventas/'],
  ['Revendedores y Buy Box', '/agencia-amazon/revendedores-buy-box/'],
  ['Agencia o freelance', '/agencia-amazon/agencia-o-freelance/'],
  ['Agencia sin permanencia', '/agencia-amazon/sin-permanencia/'],
  ['Burgos y Castilla y León', '/agencia-amazon/burgos-castilla-y-leon/'],
] };

const unlocking: FooterGroup = { title: 'Desbloqueos', links: [
  ['Desbloqueo de cuentas', '/servicios/desbloqueos-amazon/'],
  ['Cuenta suspendida', '/servicios/desbloqueos-amazon/cuenta-suspendida/'],
  ['ASIN bloqueado', '/servicios/desbloqueos-amazon/asin-bloqueado/'],
  ['Fondos retenidos', '/servicios/desbloqueos-amazon/fondos-retenidos/'],
  ['Verificación de identidad', '/servicios/desbloqueos-amazon/verificacion-identidad/'],
] };

const agency: FooterGroup = { title: 'Agencia', links: [
  ['Agencia Amazon', '/agencia-amazon/'],
  ['Sobre nosotros', '/sobre-nosotros/'],
  ['Casos de éxito', '/casos-de-exito/'],
  ['Opiniones', '/opiniones/'],
  ['Precios', '/precios/'],
  ['Contacto', '/contacto/'],
] };

const resources: FooterGroup = { title: 'Recursos', links: [
  ['Guías Amazon', '/guias/'],
  ['Amazon FBA o FBM', '/amazon-fba-fbm/'],
  ['Glosario', '/glosario/'],
  ['Blog', '/blog/'],
] };
const legal: FooterGroup = { title: 'Legal', links: [
  ['Aviso legal', '/aviso-legal/'],
  ['Política de privacidad', '/politica-de-privacidad/'],
  ['Política de cookies', '/politica-de-cookies/'],
] };

// Cuatro columnas de alto parecido.
export const footerColumns: FooterGroup[][] = [[services], [situations], [unlocking, resources], [agency, legal]];
