import { forwardRef, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { COMUNAS, OTRA_COMUNA, PLANES, TIPOS_LOCAL, formatearEntero, formatearPesos, type PlanNombre } from '../lib/catalogo';
import {
  crearRegistro,
  esDuplicado,
  esPlanMenor,
  recomendarPlan,
  validarFormulario,
  validarMetros,
  type CampoFormulario,
  type DatosFormulario,
  type Registro,
} from '../lib/registros';
import { Confirmacion } from './Confirmacion';
import { Badge, TituloSeccion } from './Ficha';

const VACIO: DatosFormulario = {
  local: '',
  tipoLocal: '',
  metros: '',
  manejaAlimentos: false,
  comuna: '',
  correo: '',
  planElegido: null,
};

const ORDEN_CAMPOS: CampoFormulario[] = ['local', 'tipoLocal', 'metros', 'comuna', 'correo', 'planElegido'];

export const MSG_DUPLICADO = 'Este correo ya está anotado para esa comuna.';
export const MSG_ERROR_GUARDADO = 'No pudimos guardar tu registro en este dispositivo. Probá de nuevo.';

const claseCampo =
  'block w-full min-h-[48px] rounded-none border bg-white px-3 py-2.5 text-base text-tinta placeholder:text-salvia focus:border-botella focus:outline-none focus:ring-2 focus:ring-botella/30';

interface Props {
  registros: readonly Registro[];
  /** Escribe el array completo en el almacenamiento. Devuelve true solo si se guardó. */
  persistir: (registros: Registro[]) => boolean;
  /** Se llama recién después de que persistir devolvió true. */
  alGuardar: (registros: Registro[]) => void;
  modoMemoria: boolean;
}

export const Formulario = forwardRef<HTMLInputElement, Props>(function Formulario(
  { registros, persistir, alGuardar, modoMemoria },
  refLocal,
) {
  const [datos, setDatos] = useState<DatosFormulario>(VACIO);
  const [tocados, setTocados] = useState<Partial<Record<CampoFormulario, boolean>>>({});
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [errorDuplicado, setErrorDuplicado] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(false);
  const [confirmado, setConfirmado] = useState<Registro | null>(null);
  const refs = useRef<Partial<Record<CampoFormulario, HTMLElement | null>>>({});

  const errores = validarFormulario(datos);
  if (errorDuplicado) errores.correo = MSG_DUPLICADO;
  const visible = (c: CampoFormulario) => (tocados[c] || intentoEnvio || (c === 'correo' && errorDuplicado) ? errores[c] : undefined);

  const metrosValidos = validarMetros(datos.metros);
  const recomendado: PlanNombre | null = metrosValidos.ok ? recomendarPlan(metrosValidos.valor) : null;
  const avisoMenor =
    metrosValidos.ok && recomendado && datos.planElegido && esPlanMenor(datos.planElegido, recomendado)
      ? `Para ${formatearEntero(metrosValidos.valor)} m² recomendamos el Plan ${recomendado}. Con el Plan ${datos.planElegido} la cantidad de estaciones puede no alcanzar para cubrir todo el local.`
      : null;

  function cambiar<K extends keyof DatosFormulario>(campo: K, valor: DatosFormulario[K]) {
    setDatos((d) => ({ ...d, [campo]: valor }));
    if (campo === 'correo' || campo === 'comuna') setErrorDuplicado(false);
    setErrorGuardado(false);
  }

  function cambiarMetros(e: ChangeEvent<HTMLInputElement>) {
    const texto = e.target.value;
    const r = validarMetros(texto);
    // Cada valor válido de metros vuelve a marcar el plan recomendado.
    setDatos((d) => ({ ...d, metros: texto, planElegido: r.ok ? recomendarPlan(r.valor) : d.planElegido }));
    setErrorGuardado(false);
  }

  const tocar = (c: CampoFormulario) => () => setTocados((t) => ({ ...t, [c]: true }));

  function enviar(e: FormEvent) {
    e.preventDefault();
    setIntentoEnvio(true);
    setErrorGuardado(false);

    // 1. Validar
    const errs = validarFormulario(datos);
    const primero = ORDEN_CAMPOS.find((c) => errs[c]);
    if (primero) {
      refs.current[primero]?.focus();
      return;
    }
    if (esDuplicado(registros, datos.correo, datos.comuna as Registro['comuna'])) {
      setErrorDuplicado(true);
      refs.current.correo?.focus();
      return;
    }

    // 2. Armar el nuevo array
    const nuevo = crearRegistro(datos, registros);
    const nuevoArray = [...registros, nuevo];

    // 3. Guardar (setItem con try/catch dentro de persistir)
    if (!persistir(nuevoArray)) {
      setErrorGuardado(true);
      return;
    }

    // 4. Recién ahora: estado de React y éxito
    alGuardar(nuevoArray);
    setConfirmado(nuevo);
  }

  function anotarOtro() {
    setDatos(VACIO);
    setTocados({});
    setIntentoEnvio(false);
    setErrorDuplicado(false);
    setErrorGuardado(false);
    setConfirmado(null);
    requestAnimationFrame(() => (refs.current.local as HTMLInputElement | null)?.focus());
  }

  const ayuda = (c: CampoFormulario) => {
    const msg = visible(c);
    return {
      'aria-invalid': msg ? true : undefined,
      'aria-describedby': `${c}-error`,
    } as const;
  };

  const mensajeError = (campo: CampoFormulario) => (
    <p id={`${campo}-error`} aria-live="polite" className="mt-1.5 min-h-0 text-sm font-medium text-error">
      {visible(campo) ?? ''}
    </p>
  );

  const borde = (c: CampoFormulario) => (visible(c) ? 'border-error' : 'border-salvia');

  return (
    <section id="formulario" aria-labelledby="titulo-formulario" className="scroll-mt-4">
      <TituloSeccion numero="03" id="titulo-formulario">
        Calculá tu plan y anotate
      </TituloSeccion>

      {confirmado ? (
        <Confirmacion registro={confirmado} alAnotarOtro={anotarOtro} modoMemoria={modoMemoria} />
      ) : (
        <form noValidate onSubmit={enviar} className="border border-salvia/50 bg-white p-4 sm:p-5">
          <p className="mb-5 text-[15px] text-salvia">
            Cargá los datos de tu local. Te recomendamos un plan según la superficie y podés elegir otro. Anotarte no
            implica contratar ni pagar nada.
          </p>

          <div className="space-y-4">
            <div>
              <label htmlFor="local" className="etiqueta mb-1.5 block text-salvia">
                Nombre del local <span aria-hidden="true">*</span>
              </label>
              <input
                id="local"
                ref={(el) => {
                  refs.current.local = el;
                  if (typeof refLocal === 'function') refLocal(el);
                  else if (refLocal) refLocal.current = el;
                }}
                type="text"
                autoComplete="organization"
                required
                value={datos.local}
                onChange={(e) => cambiar('local', e.target.value)}
                onBlur={tocar('local')}
                className={`${claseCampo} ${borde('local')}`}
                {...ayuda('local')}
              />
              {mensajeError('local')}
            </div>

            <div>
              <label htmlFor="tipoLocal" className="etiqueta mb-1.5 block text-salvia">
                Tipo de local <span aria-hidden="true">*</span>
              </label>
              <select
                id="tipoLocal"
                ref={(el) => (refs.current.tipoLocal = el)}
                required
                value={datos.tipoLocal}
                onChange={(e) => {
                  cambiar('tipoLocal', e.target.value);
                  tocar('tipoLocal')();
                }}
                onBlur={tocar('tipoLocal')}
                className={`${claseCampo} ${borde('tipoLocal')}`}
                {...ayuda('tipoLocal')}
              >
                <option value="" disabled>
                  Elegí una opción
                </option>
                {TIPOS_LOCAL.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {mensajeError('tipoLocal')}
            </div>

            <div>
              <label htmlFor="metros" className="etiqueta mb-1.5 block text-salvia">
                Superficie del local en m² <span aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  id="metros"
                  ref={(el) => (refs.current.metros = el)}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  placeholder="Ej.: 220"
                  value={datos.metros}
                  onChange={cambiarMetros}
                  onBlur={tocar('metros')}
                  className={`${claseCampo} num pr-12 text-right ${borde('metros')}`}
                  aria-invalid={visible('metros') ? true : undefined}
                  aria-describedby="metros-ayuda metros-error"
                />
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-salvia">
                  m²
                </span>
              </div>
              <p id="metros-ayuda" className="mt-1.5 text-sm text-salvia">
                Número entero entre 1 y 20.000.
                {recomendado && metrosValidos.ok && (
                  <span className="num font-medium text-botella">
                    {' '}
                    Recomendado para {formatearEntero(metrosValidos.valor)} m²: Plan {recomendado}.
                  </span>
                )}
              </p>
              {mensajeError('metros')}
            </div>

            <div>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={datos.manejaAlimentos}
                  onChange={(e) => cambiar('manejaAlimentos', e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-botella"
                />
                <span className="text-base">Manejo alimentos</span>
              </label>
            </div>

            <div>
              <label htmlFor="comuna" className="etiqueta mb-1.5 block text-salvia">
                Comuna <span aria-hidden="true">*</span>
              </label>
              <select
                id="comuna"
                ref={(el) => (refs.current.comuna = el)}
                required
                value={datos.comuna}
                onChange={(e) => {
                  cambiar('comuna', e.target.value);
                  tocar('comuna')();
                }}
                onBlur={tocar('comuna')}
                className={`${claseCampo} ${borde('comuna')}`}
                aria-invalid={visible('comuna') ? true : undefined}
                aria-describedby="comuna-nota comuna-error"
              >
                <option value="" disabled>
                  Elegí una comuna
                </option>
                {COMUNAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div id="comuna-nota" aria-live="polite">
                {datos.comuna === OTRA_COMUNA && (
                  <p className="mt-2 border-l-4 border-salvia bg-fondo px-3 py-2 text-[15px] text-tinta">
                    Todavía no llegamos a tu comuna. Podés anotarte igual y te avisamos si ampliamos la cobertura.
                  </p>
                )}
              </div>
              {mensajeError('comuna')}
            </div>

            <div>
              <label htmlFor="correo" className="etiqueta mb-1.5 block text-salvia">
                Correo <span aria-hidden="true">*</span>
              </label>
              <input
                id="correo"
                ref={(el) => (refs.current.correo = el)}
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                required
                placeholder="nombre@tulocal.cl"
                value={datos.correo}
                onChange={(e) => cambiar('correo', e.target.value)}
                onBlur={tocar('correo')}
                className={`${claseCampo} ${borde('correo')}`}
                {...ayuda('correo')}
              />
              {mensajeError('correo')}
            </div>

            <fieldset
              ref={(el) => (refs.current.planElegido = el)}
              tabIndex={-1}
              aria-describedby="plan-aviso planElegido-error"
              className="focus:outline-none"
            >
              <legend className="etiqueta mb-1.5 text-salvia">
                Plan <span aria-hidden="true">*</span>
              </legend>
              <div className="space-y-2">
                {PLANES.map((p) => {
                  const esRecomendado = recomendado === p.nombre;
                  return (
                    <label key={p.nombre} className="block cursor-pointer">
                      <input
                        type="radio"
                        name="plan"
                        value={p.nombre}
                        checked={datos.planElegido === p.nombre}
                        onChange={() => cambiar('planElegido', p.nombre)}
                        className="peer sr-only"
                      />
                      <span className="flex min-h-[56px] items-center gap-3 border border-salvia bg-white px-3 py-2.5 text-tinta transition-colors peer-checked:border-botella peer-checked:bg-botella peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-senal [&_.sub]:text-salvia peer-checked:[&_.sub]:text-white/80 peer-checked:[&_.punto]:border-white peer-checked:[&_.punto]:bg-senal">
                        <span aria-hidden="true" className="punto h-4 w-4 shrink-0 rounded-full border-2 border-salvia" />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">Plan {p.nombre}</span>
                            {esRecomendado && <Badge>Recomendado</Badge>}
                          </span>
                          <span className="sub num block text-sm">
                            {p.estaciones} estaciones · {p.superficie}
                          </span>
                        </span>
                        <span className="num shrink-0 text-right font-semibold">
                          {formatearPesos(p.precioMensual)}
                          <span className="sub block text-xs font-normal">al mes</span>
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <div id="plan-aviso" aria-live="polite">
                {avisoMenor && (
                  <p className="mt-3 border border-senal bg-senal-suave px-3 py-2.5 text-[15px] text-tinta">{avisoMenor}</p>
                )}
              </div>
              {mensajeError('planElegido')}
            </fieldset>
          </div>

          <div role="alert" className="mt-4">
            {errorGuardado && (
              <p className="border-l-4 border-error bg-white px-3 py-2 text-[15px] font-medium text-error">{MSG_ERROR_GUARDADO}</p>
            )}
          </div>

          <button
            type="submit"
            className="mt-4 min-h-[48px] w-full bg-botella px-5 py-3 text-base font-semibold text-white hover:bg-botella/90 active:bg-tinta"
          >
            Anotarme
          </button>
          <p className="mt-2 text-center text-sm text-salvia">No contrata ni cobra nada. Te avisamos cuando lancemos el servicio.</p>
        </form>
      )}
    </section>
  );
});

