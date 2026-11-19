import { PLANES, formatearPesos } from '../lib/catalogo';
import { FilaDato, TituloSeccion } from './Ficha';

export function FichaPlanes() {
  return (
    <section aria-labelledby="titulo-planes">
      <TituloSeccion numero="01" id="titulo-planes">
        Ficha técnica de planes
      </TituloSeccion>
      <p className="mb-4 text-[15px] text-salvia-fuerte">
        Precios mensuales en pesos chilenos, IVA incluido. El plan se recomienda según la superficie del local.
      </p>

      {/* Mobile: tarjetas apiladas */}
      <ul className="space-y-3 sm:hidden">
        {PLANES.map((p) => (
          <li key={p.nombre} className="border border-salvia/50 bg-white">
            <div className="flex items-baseline justify-between border-b border-salvia/50 bg-botella px-4 py-2.5 text-white">
              <h3 className="font-semibold">Plan {p.nombre}</h3>
              <span className="num font-semibold">{formatearPesos(p.precioMensual)}/mes</span>
            </div>
            <dl className="px-4 py-1">
              <FilaDato etiqueta="Superficie">{p.superficie}</FilaDato>
              <FilaDato etiqueta="Visitas/mes" numerico>{p.visitasPorMes}</FilaDato>
              <FilaDato etiqueta="Duración visita" numerico>{p.duracionVisitaMin} min</FilaDato>
              <FilaDato etiqueta="Estaciones de monitoreo" numerico>{p.estaciones}</FilaDato>
            </dl>
          </li>
        ))}
      </ul>

      {/* Desde 640 px: tabla */}
      <div className="hidden border border-salvia/50 bg-white sm:block">
        <table className="w-full border-collapse text-[15px]">
          <caption className="sr-only">Planes de monitoreo mensual con superficie, visitas, duración, estaciones y precio</caption>
          <thead>
            <tr className="bg-botella text-left text-white">
              <th scope="col" className="etiqueta px-3 py-2.5 font-semibold">Plan</th>
              <th scope="col" className="etiqueta px-3 py-2.5 font-semibold">Superficie</th>
              <th scope="col" className="etiqueta px-3 py-2.5 text-right font-semibold">Visitas/mes</th>
              <th scope="col" className="etiqueta px-3 py-2.5 text-right font-semibold">Duración visita</th>
              <th scope="col" className="etiqueta px-3 py-2.5 text-right font-semibold">Estaciones</th>
              <th scope="col" className="etiqueta px-3 py-2.5 text-right font-semibold">Precio/mes</th>
            </tr>
          </thead>
          <tbody>
            {PLANES.map((p) => (
              <tr key={p.nombre} className="border-t border-salvia/30">
                <th scope="row" className="px-3 py-3 text-left font-semibold text-botella">{p.nombre}</th>
                <td className="px-3 py-3">{p.superficie}</td>
                <td className="num px-3 py-3 text-right">{p.visitasPorMes}</td>
                <td className="num px-3 py-3 text-right">{p.duracionVisitaMin} min</td>
                <td className="num px-3 py-3 text-right">{p.estaciones}</td>
                <td className="num px-3 py-3 text-right font-semibold">{formatearPesos(p.precioMensual)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-salvia-fuerte">Planes y precios de prueba.</p>
    </section>
  );
}
