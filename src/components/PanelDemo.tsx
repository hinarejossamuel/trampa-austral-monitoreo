import { formatearEntero } from '../lib/catalogo';
import { CLAVE_REGISTROS, enmascararCorreo, esPlanMenor, type Registro } from '../lib/registros';
import { TituloSeccion } from './Ficha';

function formatearFecha(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${dos(d.getDate())}-${dos(d.getMonth() + 1)}-${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

function Lista({ titulo, registros, id }: { titulo: string; registros: Registro[]; id: string }) {
  return (
    <div>
      <h3 id={id} className="mb-2 flex items-baseline justify-between border-b border-salvia pb-1.5">
        <span className="etiqueta text-botella">{titulo}</span>
        <span className="num text-sm font-semibold" aria-label={`${registros.length} registros`}>
          {registros.length}
        </span>
      </h3>
      {registros.length === 0 ? (
        <p className="py-2 text-[15px] text-salvia-fuerte">Sin registros.</p>
      ) : (
        <ul aria-labelledby={id} className="space-y-2">
          {registros.map((r) => {
            const menor = esPlanMenor(r.planElegido, r.planRecomendado);
            return (
              <li key={r.codigo} className="border border-salvia/50 bg-white px-3 py-2.5 text-[15px]">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 break-words font-semibold">{r.local}</span>
                  <span className="num shrink-0 text-sm text-salvia">{r.codigo}</span>
                </div>
                <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-sm">
                  <dt className="etiqueta self-center text-salvia">Superficie</dt>
                  <dd className="num text-right">{formatearEntero(r.metros)} m²</dd>
                  <dt className="etiqueta self-center text-salvia">Plan elegido</dt>
                  <dd className="text-right">
                    {r.planElegido}
                    {menor && (
                      <span className="ml-1.5 inline-block bg-senal-suave px-1 text-xs font-semibold ring-1 ring-senal">
                        menor que {r.planRecomendado}
                      </span>
                    )}
                  </dd>
                  <dt className="etiqueta self-center text-salvia">Comuna</dt>
                  <dd className="text-right">{r.comuna}</dd>
                  <dt className="etiqueta self-center text-salvia">Fecha</dt>
                  <dd className="num text-right">{formatearFecha(r.fecha)}</dd>
                  <dt className="etiqueta self-center text-salvia">Correo</dt>
                  <dd className="break-all text-right">{enmascararCorreo(r.correo)}</dd>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function PanelDemo({ registros, modoMemoria }: { registros: readonly Registro[]; modoMemoria: boolean }) {
  const ordenados = [...registros].sort((a, b) => a.codigo.localeCompare(b.codigo));
  const interesados = ordenados.filter((r) => r.estado === 'Interesado');
  const fuera = ordenados.filter((r) => r.estado === 'Fuera de cobertura');

  return (
    <section aria-labelledby="titulo-demo" className="mt-10">
      <TituloSeccion numero="04" id="titulo-demo">
        Panel de revisión
      </TituloSeccion>
      <details className="group border border-salvia/50 bg-white">
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-botella [&::-webkit-details-marker]:hidden">
          <span>Registros guardados en este dispositivo (demo)</span>
          <span className="num flex shrink-0 items-center gap-2 text-sm text-salvia">
            {registros.length}
            <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-180">
              ▾
            </span>
          </span>
        </summary>
        <div className="border-t border-salvia/50 bg-fondo p-4">
          <p className="mb-4 text-sm text-salvia-fuerte">
            {modoMemoria
              ? 'Mostrando solo lo anotado en esta pestaña: los datos guardados no se pudieron leer.'
              : `Datos leídos de localStorage (clave ${CLAVE_REGISTROS}). Recargá la página para comprobar que siguen acá.`}
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <Lista titulo="Interesados" registros={interesados} id="lista-interesados" />
            <Lista titulo="Fuera de cobertura" registros={fuera} id="lista-fuera" />
          </div>
        </div>
      </details>
    </section>
  );
}
