// Rama de pruebas: cinco formas distintas de contar los siete servicios
export const PRUEBAS = [
  { id: 'producto', nombre: 'El producto', fondo: 'oscuro' },
  { id: 'valla', nombre: 'La valla', fondo: 'oscuro' },
  { id: 'pendulo', nombre: 'El péndulo', fondo: 'claro' },
  { id: 'piezas', nombre: 'Las piezas', fondo: 'claro' },
  { id: 'muro', nombre: 'El muro', fondo: 'oscuro' },
] as const;
export type Prueba = (typeof PRUEBAS)[number]['id'];
