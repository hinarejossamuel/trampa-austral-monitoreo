// Catálogo de prueba del servicio de monitoreo mensual.
// Todos los valores (planes, precios, coberturas y capacidad) son simulados.

export type PlanNombre = 'Despensa' | 'Bodega' | 'Galpón';

export interface Plan {
  nombre: PlanNombre;
  /** Posición en el orden Despensa < Bodega < Galpón. */
  orden: number;
  superficie: string;
  visitasPorMes: number;
  duracionVisitaMin: number;
  estaciones: number;
  /** Precio mensual en pesos chilenos, IVA incluido. */
  precioMensual: number;
}

export const PLANES: readonly Plan[] = [
  {
    nombre: 'Despensa',
    orden: 1,
    superficie: 'hasta 80 m²',
    visitasPorMes: 1,
    duracionVisitaMin: 30,
    estaciones: 4,
    precioMensual: 39900,
  },
  {
    nombre: 'Bodega',
    orden: 2,
    superficie: '81 a 300 m²',
    visitasPorMes: 1,
    duracionVisitaMin: 60,
    estaciones: 10,
    precioMensual: 74900,
  },
  {
    nombre: 'Galpón',
    orden: 3,
    superficie: 'más de 300 m²',
    visitasPorMes: 2,
    duracionVisitaMin: 90,
    estaciones: 18,
    precioMensual: 129900,
  },
];

export function obtenerPlan(nombre: PlanNombre): Plan {
  const plan = PLANES.find((p) => p.nombre === nombre);
  if (!plan) throw new Error(`Plan desconocido: ${nombre}`);
  return plan;
}

export const TIPOS_LOCAL = ['Bodega', 'Restorán', 'Panadería', 'Almacén', 'Otro'] as const;
export type TipoLocal = (typeof TIPOS_LOCAL)[number];

export const COMUNAS_CON_COBERTURA = ['Temuco', 'Padre Las Casas', 'Vilcún', 'Lautaro'] as const;
export const OTRA_COMUNA = 'Otra comuna';
export const COMUNAS = [...COMUNAS_CON_COBERTURA, OTRA_COMUNA] as const;
export type Comuna = (typeof COMUNAS)[number];

export const HORARIO = 'Lunes a viernes de 8 a 17 h';
/** Solo informativo: no descuenta cupos ni limita registros. */
export const LOCALES_POR_CUADRILLA_POR_DIA = 5;

export const METROS_MIN = 1;
export const METROS_MAX = 20000;

/** Formatea pesos chilenos con punto de miles: 39900 → "$39.900". */
export function formatearPesos(valor: number): string {
  const entero = Math.round(valor).toString();
  return '$' + entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Formatea enteros con punto de miles: 20000 → "20.000". */
export function formatearEntero(valor: number): string {
  return Math.round(valor).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
