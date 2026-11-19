import { useCallback, useRef, useState } from 'react';
import { Cobertura } from './components/Cobertura';
import { FichaPlanes } from './components/FichaPlanes';
import { Formulario } from './components/Formulario';
import { PanelDemo } from './components/PanelDemo';
import { PLANES, formatearPesos } from './lib/catalogo';
import { cargarRegistros, guardarRegistros, type Registro, type ResultadoCarga } from './lib/registros';
import { SEMILLA } from './lib/semilla';

function cargaInicial(): ResultadoCarga {
  try {
    return cargarRegistros(window.localStorage, SEMILLA);
  } catch {
    // Acceder a window.localStorage puede lanzar (navegación privada, cookies bloqueadas).
    return { tipo: 'error', registros: [], motivo: 'no-disponible' };
  }
}

export default function App() {
  const [carga] = useState(cargaInicial);
  const [registros, setRegistros] = useState<Registro[]>(carga.registros);
  const modoMemoria = carga.tipo === 'error';
  const refPrimerCampo = useRef<HTMLInputElement>(null);

  const persistir = useCallback(
    (nuevos: Registro[]) => {
      // Con datos dañados no se sobrescribe la clave: se trabaja solo en memoria.
      if (modoMemoria) return true;
      return guardarRegistros(window.localStorage, nuevos).ok;
    },
    [modoMemoria],
  );

  function irAlFormulario() {
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('formulario')?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
    refPrimerCampo.current?.focus({ preventScroll: true });
  }

  const desde = formatearPesos(Math.min(...PLANES.map((p) => p.precioMensual)));

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="border-b border-salvia/50 bg-white">
        <div className="bg-botella">
          <div className="mx-auto flex max-w-6xl items-center px-4 py-2.5">
            <p className="text-[15px] font-semibold tracking-wide text-white">Control Sanitario Trampa Austral</p>
          </div>
        </div>
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <p className="etiqueta inline-block border border-l-[6px] border-salvia/60 border-l-senal py-1 pl-2.5 pr-2.5 text-botella">
              Servicio nuevo · Monitoreo mensual de roedores
            </p>
            <h1 className="mt-4 text-[28px] font-semibold leading-tight text-botella sm:text-4xl">
              Tu local revisado todos los meses, con registro de cada visita.
            </h1>
            <p className="mt-3 max-w-2xl text-base text-tinta sm:text-lg">
              Instalamos estaciones de monitoreo numeradas, las revisamos en una visita programada y te dejamos el detalle
              por escrito. Cargá los metros de tu local y te recomendamos el plan que corresponde.
            </p>
            <button
              type="button"
              onClick={irAlFormulario}
              className="mt-6 min-h-[48px] w-full bg-botella px-6 py-3 text-base font-semibold text-white hover:bg-botella/90 active:bg-tinta sm:w-auto"
            >
              Calcular mi plan
            </button>
          </div>
          <dl className="border border-salvia/50 px-4 py-1 text-[15px]">
            <div className="flex justify-between gap-4 border-b border-salvia/30 py-2.5">
              <dt className="etiqueta text-salvia">Desde</dt>
              <dd className="num font-semibold">{desde}/mes</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-salvia/30 py-2.5">
              <dt className="etiqueta text-salvia">Planes</dt>
              <dd className="num">{PLANES.length}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="etiqueta text-salvia">Estado</dt>
              <dd>En preparación</dd>
            </div>
          </dl>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {modoMemoria && (
          <div role="alert" className="mb-6 border border-senal bg-senal-suave px-4 py-3 text-[15px]">
            {carga.tipo === 'error' && carga.motivo === 'corrupto'
              ? 'Los registros guardados en este dispositivo están dañados y no se pudieron leer. No los modificamos: por ahora trabajamos con una lista vacía y lo que anotes queda solo en esta pestaña.'
              : 'Este navegador no permite guardar datos en el dispositivo. Podés probar el formulario, pero lo que anotes queda solo en esta pestaña.'}
          </div>
        )}

        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_440px] xl:items-start">
          <div className="space-y-10">
            <FichaPlanes />
            <Cobertura />
          </div>
          <Formulario
            ref={refPrimerCampo}
            registros={registros}
            persistir={persistir}
            alGuardar={setRegistros}
            modoMemoria={modoMemoria}
          />
        </div>

        <PanelDemo registros={registros} modoMemoria={modoMemoria} />
      </main>

      <footer className="border-t border-salvia/50 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-tinta">
          <p className="font-semibold text-botella">Control Sanitario Trampa Austral</p>
          <p className="mt-1 text-salvia">Servicio en preparación. El registro no implica contratación. Datos de prueba.</p>
        </div>
      </footer>
    </div>
  );
}
