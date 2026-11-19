import { describe, expect, it } from 'vitest';
import { formatearPesos } from './catalogo';
import {
  CLAVE_REGISTROS,
  cargarRegistros,
  crearRegistro,
  enmascararCorreo,
  esDuplicado,
  esPlanMenor,
  estadoPorComuna,
  guardarRegistros,
  normalizarCorreo,
  recomendarPlan,
  siguienteCodigo,
  validarFormulario,
  validarMetros,
  type Almacen,
  type DatosFormulario,
} from './registros';
import { SEMILLA } from './semilla';

function almacenFalso(inicial: Record<string, string> = {}, fallaSet = false): Almacen & { datos: Record<string, string> } {
  const datos = { ...inicial };
  return {
    datos,
    getItem: (k) => (k in datos ? datos[k] : null),
    setItem: (k, v) => {
      if (fallaSet) throw new Error('QuotaExceededError');
      datos[k] = v;
    },
  };
}

const caso1: DatosFormulario = {
  local: '  Distribuidora Harinas del Sur ',
  tipoLocal: 'Bodega',
  metros: '220',
  manejaAlimentos: true,
  comuna: 'Temuco',
  correo: 'distribuidora@example.com',
  planElegido: 'Bodega',
};

describe('recomendarPlan (prueba 2)', () => {
  it.each([
    [1, 'Despensa'], [80, 'Despensa'], [81, 'Bodega'], [220, 'Bodega'],
    [300, 'Bodega'], [301, 'Galpón'], [20000, 'Galpón'],
  ])('%i m² → %s', (m2, plan) => expect(recomendarPlan(m2)).toBe(plan));
});

describe('validarMetros (prueba 5)', () => {
  it.each(['0', '-5', '80.5', '80,5', 'abc', '', '   ', '20001', '1e3', '12abc'])('rechaza %j', (v) => {
    expect(validarMetros(v).ok).toBe(false);
  });
  it.each([['1', 1], ['80', 80], [' 220 ', 220], ['20000', 20000]])('acepta %j', (v, n) => {
    expect(validarMetros(v)).toEqual({ ok: true, valor: n });
  });
  it('el formulario con metros inválidos tiene error', () => {
    for (const m of ['0', '-5', '80.5', 'abc', '', '20001']) {
      expect(validarFormulario({ ...caso1, metros: m }).metros).toBeTruthy();
    }
  });
});

describe('planes y estado', () => {
  it('detecta plan menor (prueba 3)', () => {
    expect(esPlanMenor('Despensa', 'Bodega')).toBe(true);
    expect(esPlanMenor('Galpón', 'Bodega')).toBe(false);
    expect(esPlanMenor('Bodega', 'Bodega')).toBe(false);
  });
  it('estado por comuna (prueba 4)', () => {
    expect(estadoPorComuna('Temuco')).toBe('Interesado');
    expect(estadoPorComuna('Otra comuna')).toBe('Fuera de cobertura');
  });
  it('formato de precios', () => {
    expect(formatearPesos(39900)).toBe('$39.900');
    expect(formatearPesos(129900)).toBe('$129.900');
  });
});

describe('registros', () => {
  it('caso del briefing (prueba 1)', () => {
    const r = crearRegistro(caso1, SEMILLA, new Date('2026-11-19T12:00:00Z'));
    expect(r).toMatchObject({
      codigo: 'TA-0009', local: 'Distribuidora Harinas del Sur', metros: 220,
      planRecomendado: 'Bodega', planElegido: 'Bodega', estado: 'Interesado', manejaAlimentos: true,
    });
  });
  it('duplicados por correo normalizado + comuna (prueba 6)', () => {
    const lista = [crearRegistro(caso1, SEMILLA)];
    expect(normalizarCorreo(' Distribuidora@Example.com ')).toBe('distribuidora@example.com');
    expect(esDuplicado(lista, ' Distribuidora@Example.com ', 'Temuco')).toBe(true);
    expect(esDuplicado(lista, ' Distribuidora@Example.com ', 'Lautaro')).toBe(false);
  });
  it('código correlativo = máximo + 1', () => {
    expect(siguienteCodigo([])).toBe('TA-0001');
    expect(siguienteCodigo([{ ...SEMILLA[0], codigo: 'TA-0041' }, SEMILLA[1]])).toBe('TA-0042');
  });
  it('enmascara correos', () => {
    expect(enmascararCorreo('carla@example.com')).toBe('c***@example.com');
  });
});

describe('semilla', () => {
  it('cumple las condiciones pedidas', () => {
    expect(SEMILLA).toHaveLength(8);
    expect(SEMILLA.every((r) => r.correo.endsWith('@example.com'))).toBe(true);
    expect(SEMILLA.filter((r) => r.estado === 'Fuera de cobertura').length).toBeGreaterThanOrEqual(2);
    expect(SEMILLA.some((r) => esPlanMenor(r.planElegido, r.planRecomendado))).toBe(true);
    for (const r of SEMILLA) {
      expect(r.planRecomendado).toBe(recomendarPlan(r.metros));
      expect(r.estado).toBe(estadoPorComuna(r.comuna));
    }
  });
});

describe('cargarRegistros / guardarRegistros (prueba 7)', () => {
  it('siembra solo si la clave no existe', () => {
    const a = almacenFalso();
    const r1 = cargarRegistros(a, SEMILLA);
    expect(r1).toMatchObject({ tipo: 'ok', sembrado: true });
    expect(JSON.parse(a.datos[CLAVE_REGISTROS])).toHaveLength(8);
    const r2 = cargarRegistros(a, SEMILLA);
    expect(r2).toMatchObject({ tipo: 'ok', sembrado: false });
    expect(r2.registros).toHaveLength(8);
  });
  it('"[]" es una lista vacía válida y no se vuelve a sembrar', () => {
    const a = almacenFalso({ [CLAVE_REGISTROS]: '[]' });
    expect(cargarRegistros(a, SEMILLA)).toEqual({ tipo: 'ok', registros: [], sembrado: false });
    expect(a.datos[CLAVE_REGISTROS]).toBe('[]');
  });
  it('JSON dañado: no se sobrescribe', () => {
    const a = almacenFalso({ [CLAVE_REGISTROS]: '{roto' });
    expect(cargarRegistros(a, SEMILLA)).toEqual({ tipo: 'error', registros: [], motivo: 'corrupto' });
    expect(a.datos[CLAVE_REGISTROS]).toBe('{roto');
  });
  it('setItem que falla devuelve ok:false sin lanzar', () => {
    expect(guardarRegistros(almacenFalso({}, true), [])).toEqual({ ok: false });
  });
});
