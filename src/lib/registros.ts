// Lógica pura de registros: recomendación, validación, duplicados y persistencia.
// Nada de esto envía datos fuera del dispositivo.

import {
  COMUNAS,
  COMUNAS_CON_COBERTURA,
  METROS_MAX,
  METROS_MIN,
  TIPOS_LOCAL,
  formatearEntero,
  obtenerPlan,
  type Comuna,
  type PlanNombre,
  type TipoLocal,
} from './catalogo';

export const CLAVE_REGISTROS = 'kod_plagas_registros';

export type Estado = 'Interesado' | 'Fuera de cobertura';

export interface Registro {
  codigo: string;
  local: string;
  tipoLocal: TipoLocal;
  metros: number;
  planElegido: PlanNombre;
  planRecomendado: PlanNombre;
  comuna: Comuna;
  correo: string;
  manejaAlimentos: boolean;
  fecha: string;
  estado: Estado;
}

/** Subconjunto de Storage que usa la app (permite probar con un storage falso). */
export interface Almacen {
  getItem(clave: string): string | null;
  setItem(clave: string, valor: string): void;
}

// ---------------------------------------------------------------------------
// Reglas de negocio

/** Regla 1: el plan se recomienda por superficie. */
export function recomendarPlan(m2: number): PlanNombre {
  if (m2 <= 80) return 'Despensa';
  if (m2 <= 300) return 'Bodega';
  return 'Galpón';
}

/** true si el plan elegido es menor que el recomendado (Despensa < Bodega < Galpón). */
export function esPlanMenor(elegido: PlanNombre, recomendado: PlanNombre): boolean {
  return obtenerPlan(elegido).orden < obtenerPlan(recomendado).orden;
}

/** Regla 2: la comuna define el estado. */
export function estadoPorComuna(comuna: Comuna): Estado {
  return (COMUNAS_CON_COBERTURA as readonly string[]).includes(comuna)
    ? 'Interesado'
    : 'Fuera de cobertura';
}

export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

/** Duplicado = mismo correo normalizado y misma comuna. */
export function esDuplicado(registros: readonly Registro[], correo: string, comuna: Comuna): boolean {
  const normalizado = normalizarCorreo(correo);
  return registros.some((r) => normalizarCorreo(r.correo) === normalizado && r.comuna === comuna);
}

// ---------------------------------------------------------------------------
// Validaciones

export type ResultadoMetros = { ok: true; valor: number } | { ok: false; error: string };

/**
 * Acepta solo enteros entre 1 y 20.000. Se valida el texto tal como lo escribió
 * la persona, así "80,5", "80.5", "-5", "abc" y "" se rechazan.
 */
export function validarMetros(entrada: string): ResultadoMetros {
  const texto = entrada.trim();
  if (texto === '') return { ok: false, error: 'Ingresá la superficie del local en m².' };
  if (/^-/.test(texto)) return { ok: false, error: 'La superficie tiene que ser un número mayor que cero.' };
  if (/^\d+[.,]\d*$/.test(texto) || /^[.,]\d+$/.test(texto)) {
    return { ok: false, error: 'Usá solo números enteros, sin decimales (por ejemplo, 80).' };
  }
  if (!/^\d+$/.test(texto)) return { ok: false, error: 'Escribí solo números, sin letras ni símbolos.' };

  const valor = Number(texto);
  if (valor < METROS_MIN) return { ok: false, error: 'La superficie tiene que ser un número mayor que cero.' };
  if (valor > METROS_MAX) {
    return { ok: false, error: `La superficie máxima que podemos calcular es ${formatearEntero(METROS_MAX)} m².` };
  }
  return { ok: true, valor };
}

export function validarCorreo(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizarCorreo(correo));
}

export interface DatosFormulario {
  local: string;
  tipoLocal: string;
  metros: string;
  manejaAlimentos: boolean;
  comuna: string;
  correo: string;
  planElegido: PlanNombre | null;
}

export type CampoFormulario = 'local' | 'tipoLocal' | 'metros' | 'comuna' | 'correo' | 'planElegido';
export type ErroresFormulario = Partial<Record<CampoFormulario, string>>;

export function validarFormulario(datos: DatosFormulario): ErroresFormulario {
  const errores: ErroresFormulario = {};
  if (datos.local.trim() === '') errores.local = 'Ingresá el nombre del local.';
  if (!(TIPOS_LOCAL as readonly string[]).includes(datos.tipoLocal)) errores.tipoLocal = 'Elegí el tipo de local.';
  const metros = validarMetros(datos.metros);
  if (!metros.ok) errores.metros = metros.error;
  if (!(COMUNAS as readonly string[]).includes(datos.comuna)) errores.comuna = 'Elegí la comuna del local.';
  if (datos.correo.trim() === '') errores.correo = 'Ingresá un correo para poder avisarte.';
  else if (!validarCorreo(datos.correo)) errores.correo = 'Revisá el correo: tiene que tener el formato nombre@dominio.cl.';
  if (!datos.planElegido) errores.planElegido = 'Elegí un plan.';
  return errores;
}

// ---------------------------------------------------------------------------
// Armado de registros

export function siguienteCodigo(registros: readonly Registro[]): string {
  const maximo = registros.reduce((max, r) => {
    const m = /^TA-(\d+)$/.exec(r.codigo);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);
  return 'TA-' + String(maximo + 1).padStart(4, '0');
}

/** Arma el registro a partir de datos ya validados. */
export function crearRegistro(
  datos: DatosFormulario,
  registros: readonly Registro[],
  fecha: Date = new Date(),
): Registro {
  const metros = validarMetros(datos.metros);
  if (!metros.ok || !datos.planElegido) throw new Error('crearRegistro recibió datos sin validar');
  const comuna = datos.comuna as Comuna;
  return {
    codigo: siguienteCodigo(registros),
    local: datos.local.trim(),
    tipoLocal: datos.tipoLocal.trim() as TipoLocal,
    metros: metros.valor,
    planElegido: datos.planElegido,
    planRecomendado: recomendarPlan(metros.valor),
    comuna,
    correo: normalizarCorreo(datos.correo),
    manejaAlimentos: datos.manejaAlimentos,
    fecha: fecha.toISOString(),
    estado: estadoPorComuna(comuna),
  };
}

/** c***@example.com */
export function enmascararCorreo(correo: string): string {
  const [usuario, dominio] = correo.split('@');
  if (!dominio) return '***';
  return `${usuario.charAt(0)}***@${dominio}`;
}

// ---------------------------------------------------------------------------
// Persistencia

export type ResultadoCarga =
  | { tipo: 'ok'; registros: Registro[]; sembrado: boolean }
  /** JSON dañado o storage no disponible: se trabaja en memoria sin tocar la clave. */
  | { tipo: 'error'; registros: []; motivo: 'corrupto' | 'no-disponible' };

function esRegistro(valor: unknown): valor is Registro {
  if (typeof valor !== 'object' || valor === null) return false;
  const r = valor as Record<string, unknown>;
  return typeof r.codigo === 'string' && typeof r.correo === 'string' && typeof r.comuna === 'string';
}

/**
 * Siembra solo si la clave NO existe. "[]" es una lista vacía válida.
 * Si el contenido está dañado, no se sobrescribe.
 */
export function cargarRegistros(almacen: Almacen, semilla: readonly Registro[]): ResultadoCarga {
  let crudo: string | null;
  try {
    crudo = almacen.getItem(CLAVE_REGISTROS);
  } catch {
    return { tipo: 'error', registros: [], motivo: 'no-disponible' };
  }

  if (crudo === null) {
    const registros = semilla.map((r) => ({ ...r }));
    const guardado = guardarRegistros(almacen, registros);
    if (!guardado.ok) return { tipo: 'error', registros: [], motivo: 'no-disponible' };
    return { tipo: 'ok', registros, sembrado: true };
  }

  try {
    const datos: unknown = JSON.parse(crudo);
    if (!Array.isArray(datos) || !datos.every(esRegistro)) {
      return { tipo: 'error', registros: [], motivo: 'corrupto' };
    }
    return { tipo: 'ok', registros: datos, sembrado: false };
  } catch {
    return { tipo: 'error', registros: [], motivo: 'corrupto' };
  }
}

export function guardarRegistros(almacen: Almacen, registros: readonly Registro[]): { ok: boolean } {
  try {
    almacen.setItem(CLAVE_REGISTROS, JSON.stringify(registros));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
