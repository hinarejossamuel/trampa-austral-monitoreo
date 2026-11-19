# Control Sanitario Trampa Austral · Monitoreo mensual de roedores

Landing para anunciar un servicio **nuevo** de monitoreo mensual de roedores. La persona carga los metros
cuadrados de su local, la página le recomienda un plan (que puede cambiar) y deja sus datos para que la contacten
cuando se lance el servicio. **El registro no contrata ni cobra nada.**

Público: dueños de bodegas, restoranes, panaderías y almacenes, en su mayoría desde el celular.

- **Previsualización:** https://hinarejossamuel.github.io/trampa-austral-monitoreo/
- **Repositorio:** https://github.com/hinarejossamuel/trampa-austral-monitoreo

## Despliegue

Cada push a `main` corre el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): instala
dependencias, ejecuta `npm test`, hace el build y lo publica en GitHub Pages. El build usa rutas relativas
(`base: './'` en `vite.config.ts`), así funciona bajo la subruta del repositorio. Como cada dominio tiene su propio
`localStorage`, la previsualización arranca con la semilla en cada navegador.

## Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- IBM Plex Sans (Google Fonts)
- Vitest para las pruebas de la lógica pura
- Sin backend: todos los datos viven en `localStorage`

## Cómo arrancarlo

```bash
npm install
npm run dev      # abre en la URL que muestra Vite (por defecto http://localhost:5180)
npm test         # pruebas de la lógica (src/lib)
npm run build    # chequeo de tipos + build de producción
```

## Estructura

```
src/
  lib/
    catalogo.ts       Planes, tipos de local, comunas, horario, capacidad y formato de pesos
    registros.ts      Lógica pura: recomendarPlan, normalizarCorreo, esDuplicado, validarMetros,
                      validarFormulario, crearRegistro, cargarRegistros, guardarRegistros
    semilla.ts        8 registros sintéticos de ejemplo
    registros.test.ts Pruebas de la lógica
  components/         Encabezado de ficha, planes, cobertura, formulario, confirmación y panel demo
  App.tsx             Carga inicial, persistencia y armado de la página
```

## Reglas de negocio

### Plan recomendado por superficie

| Superficie | Plan recomendado |
| --- | --- |
| `m2 <= 80` | Despensa |
| `81 <= m2 <= 300` | Bodega |
| `m2 >= 301` | Galpón |

- Cada vez que se carga o cambia un valor de metros **válido**, el plan recomendado queda seleccionado y lleva el
  badge "Recomendado".
- La persona puede elegir otro plan. Orden: Despensa < Bodega < Galpón.
- Si elige un plan **menor** que el recomendado, aparece un aviso (no bloquea el envío). Si elige uno mayor, no hay aviso.

### Superficie

Solo enteros entre 1 y 20.000. Se valida el texto en el código (no solo con atributos HTML): se rechazan decimales
(`80,5`, `80.5`), negativos, cero, texto y vacío, con un mensaje debajo del campo.

### Estado por comuna

- Temuco, Padre Las Casas, Vilcún, Lautaro → **Interesado**.
- "Otra comuna" → **Fuera de cobertura** (se guarda igual; no hay cupo).

### Duplicados

Se rechaza el mismo **correo normalizado** (`trim()` + `toLowerCase()`) con la **misma comuna**. El mismo correo
con otra comuna se acepta. Al rechazar se muestra "Este correo ya está anotado para esa comuna." y se conserva lo
escrito.

### Orden al enviar

validar → armar el nuevo array → `localStorage.setItem` dentro de `try/catch` → recién si se guardó, actualizar el
estado de React y mostrar la confirmación. Si `setItem` falla se muestra "No pudimos guardar tu registro en este
dispositivo. Probá de nuevo." y no cambia nada (ni formulario, ni códigos, ni contadores).

## Estructura del registro

Clave de `localStorage`: `kod_plagas_registros` (array JSON).

```ts
{
  codigo: string;            // "TA-0001", máximo existente + 1
  local: string;             // trim()
  tipoLocal: 'Bodega' | 'Restorán' | 'Panadería' | 'Almacén' | 'Otro';
  metros: number;            // entero
  planElegido: 'Despensa' | 'Bodega' | 'Galpón';
  planRecomendado: 'Despensa' | 'Bodega' | 'Galpón';
  comuna: 'Temuco' | 'Padre Las Casas' | 'Vilcún' | 'Lautaro' | 'Otra comuna';
  correo: string;            // trim() + toLowerCase()
  manejaAlimentos: boolean;
  fecha: string;             // ISO 8601
  estado: 'Interesado' | 'Fuera de cobertura';
}
```

### Semilla y datos dañados

- La semilla (8 registros) se carga **solo si la clave no existe** (`getItem(clave) === null`).
- `"[]"` es una lista vacía válida: no se vuelve a sembrar.
- Si el JSON está dañado (o no es un array de registros), **no se sobrescribe**: se muestra un aviso y la página trabaja
  con una lista vacía en memoria. En ese modo los registros nuevos quedan solo en la pestaña y la confirmación lo
  aclara, para no pisar los datos guardados.

## Qué está simulado

Todo: catálogo de planes y precios, coberturas, horario, capacidad (texto informativo, no descuenta nada) y
registros. No se envían correos ni se conecta con WhatsApp, pagos ni analytics. Los únicos recursos externos son las
fuentes de Google Fonts.

## Reiniciar los datos de ejemplo

No hay botón de reinicio en la landing. En la consola del navegador:

```js
localStorage.removeItem('kod_plagas_registros')
```

y recargá la página para que vuelva la semilla. Para probar la lista vacía: `localStorage.setItem('kod_plagas_registros', '[]')`.

## Accesibilidad y mobile

- Labels asociados a cada campo, errores con `aria-live` y `aria-invalid`, foco al primer campo con error.
- Áreas táctiles de 44 px o más; inputs de 16 px para que iOS no haga zoom; sin scroll horizontal a 360 px.
- Contraste AA: el verde grisáceo `#5C7A70` se usa para texto solo sobre blanco; sobre el gris `#EEF0ED` se usa una
  variante más oscura (`#4A655C`) porque el original no llega a 4,5:1.
- En pantallas de 1280 px o más, la ficha de planes y el formulario van lado a lado.

## Pruebas de aceptación

1. Caso del briefing: local "Distribuidora Harinas del Sur", tipo Bodega, 220 m², "Manejo alimentos" marcado, comuna
   Temuco, correo distribuidora@example.com → se marca solo el Plan Bodega como recomendado, se guarda con estado
   "Interesado" y la confirmación incluye el texto de la bitácora mensual.
2. 80 → Despensa; 81 → Bodega; 300 → Bodega; 301 → Galpón.
3. Con 220 m², elegir Despensa muestra el aviso y permite enviar igual.
4. "Otra comuna" se guarda con estado "Fuera de cobertura" y muestra el mensaje final distinto.
5. 0, -5, 80.5, "abc", vacío y 20001 no se envían.
6. Al repetir el correo " Distribuidora@Example.com " con Temuco, se rechaza como duplicado. Con Lautaro, se acepta.
7. Al recargar, los registros siguen ahí y la semilla no se duplica. Con la clave en "[]", no se vuelve a sembrar.
8. Se usa bien a 360 px de ancho.

Las pruebas 2, 5, 6 y 7 (y la lógica de 1, 3 y 4) están cubiertas por `npm test`; todas se verificaron también a mano
en el navegador.
