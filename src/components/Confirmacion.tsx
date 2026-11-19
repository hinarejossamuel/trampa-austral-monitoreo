import { useEffect, useRef } from 'react';
import { formatearEntero } from '../lib/catalogo';
import { esPlanMenor, type Registro } from '../lib/registros';
import { FilaDato } from './Ficha';

export const MSG_BITACORA =
  'Como tu local maneja alimentos, el servicio incluye una bitácora mensual de monitoreo con el registro de cada visita y de las estaciones, para que la tengas a mano ante una fiscalización.';

export function mensajeConfirmacion(r: Registro): string {
  return r.estado === 'Interesado'
    ? `Listo, quedaste anotado. Cuando lancemos el servicio en ${r.comuna} te escribimos a ${r.correo} para coordinar la primera visita.`
    : `Te anotamos en la lista de espera. Hoy no tenemos cobertura en tu comuna; si la ampliamos, te avisamos a ${r.correo}.`;
}

export function Confirmacion({
  registro: r,
  alAnotarOtro,
  modoMemoria,
}: {
  registro: Registro;
  alAnotarOtro: () => void;
  modoMemoria: boolean;
}) {
  const refTitulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    refTitulo.current?.focus();
  }, []);

  const interesado = r.estado === 'Interesado';

  return (
    <div className="border border-salvia/50 bg-white">
      <div className={`flex items-baseline justify-between gap-3 px-4 py-3 ${interesado ? 'bg-botella text-white' : 'bg-senal text-tinta'}`}>
        <h3 ref={refTitulo} tabIndex={-1} className="font-semibold focus:outline-none">
          {interesado ? 'Registro confirmado' : 'Lista de espera'}
        </h3>
        <span className="num font-semibold">{r.codigo}</span>
      </div>

      <div className="p-4 sm:p-5" role="status">
        <p className="text-base">{mensajeConfirmacion(r)}</p>
        {r.manejaAlimentos && (
          <p className="mt-3 border-l-4 border-botella bg-fondo px-3 py-2 text-[15px]">{MSG_BITACORA}</p>
        )}
        {modoMemoria && (
          <p className="mt-3 border border-senal bg-senal-suave px-3 py-2 text-[15px]">
            Este registro quedó solo en memoria: no se guardó en el dispositivo porque los datos guardados no se pudieron
            leer.
          </p>
        )}

        <dl className="mt-4 border-t border-salvia/50">
          <FilaDato etiqueta="Código" numerico>{r.codigo}</FilaDato>
          <FilaDato etiqueta="Local">{r.local}</FilaDato>
          <FilaDato etiqueta="Superficie" numerico>{formatearEntero(r.metros)} m²</FilaDato>
          <FilaDato etiqueta="Plan recomendado">{r.planRecomendado}</FilaDato>
          <FilaDato etiqueta="Plan elegido">
            {r.planElegido}
            {esPlanMenor(r.planElegido, r.planRecomendado) && (
              <span className="block text-sm text-salvia">menor que el recomendado</span>
            )}
          </FilaDato>
          <FilaDato etiqueta="Comuna">{r.comuna}</FilaDato>
          <FilaDato etiqueta="Estado">{r.estado}</FilaDato>
        </dl>

        <button
          type="button"
          onClick={alAnotarOtro}
          className="mt-5 min-h-[48px] w-full border-2 border-botella bg-white px-5 py-3 text-base font-semibold text-botella hover:bg-fondo"
        >
          Anotar otro local
        </button>
      </div>
    </div>
  );
}
