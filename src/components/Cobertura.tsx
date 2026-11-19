import { COMUNAS_CON_COBERTURA, HORARIO, LOCALES_POR_CUADRILLA_POR_DIA } from '../lib/catalogo';
import { FilaDato, TituloSeccion } from './Ficha';

export function Cobertura() {
  const comunas = COMUNAS_CON_COBERTURA.slice(0, -1).join(', ') + ' y ' + COMUNAS_CON_COBERTURA[COMUNAS_CON_COBERTURA.length - 1];
  return (
    <section aria-labelledby="titulo-cobertura">
      <TituloSeccion numero="02" id="titulo-cobertura">
        Cobertura y operación
      </TituloSeccion>
      <dl className="border border-salvia/50 bg-white px-4 py-1">
        <FilaDato etiqueta="Comunas con cobertura">{comunas}</FilaDato>
        <FilaDato etiqueta="Horario de visitas">{HORARIO}</FilaDato>
        <FilaDato etiqueta="Capacidad" numerico>
          Una cuadrilla atiende hasta {LOCALES_POR_CUADRILLA_POR_DIA} locales por día
        </FilaDato>
      </dl>
      <p className="mt-2 text-sm text-salvia-fuerte">
        Coberturas y capacidad de prueba, solo informativas.
      </p>
    </section>
  );
}
