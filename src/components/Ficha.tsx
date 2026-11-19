import type { ReactNode } from 'react';

/** Fila "dato: valor" con etiqueta en mayúscula pequeña y valor alineado a la derecha. */
export function FilaDato({
  etiqueta,
  children,
  numerico = false,
}: {
  etiqueta: string;
  children: ReactNode;
  numerico?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-salvia/30 py-2.5 last:border-b-0">
      <dt className="etiqueta text-salvia">{etiqueta}</dt>
      <dd className={`ml-auto max-w-full text-right text-[15px] ${numerico ? 'num' : ''} break-words`}>{children}</dd>
    </div>
  );
}

/** Encabezado de sección con número de ficha. */
export function TituloSeccion({ numero, id, children }: { numero: string; id?: string; children: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline gap-3 border-b-2 border-botella pb-2">
      <span className="etiqueta num text-salvia-fuerte">{numero}</span>
      <h2 id={id} className="text-xl font-semibold text-botella sm:text-2xl">
        {children}
      </h2>
    </div>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-sm bg-senal px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-tinta">
      {children}
    </span>
  );
}
