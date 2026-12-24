/**
 * Edición visual con TinaCMS en páginas estáticas.
 * Entrega el formulario que lee el editor y las marcas data-tina-field de cada zona.
 * Fuera del editor, los visitantes no cargan nada extra.
 */
import { addMetadata, hashFromQuery } from '@tinacms/bridge/metadata';
import { renderFormPayload } from '@tinacms/bridge/form-payload';
import client from '../../tina/__generated__/client';

export async function edicionProyecto(id: string) {
  const r = await client.queries.proyectos({ relativePath: `${id}.md` });
  const qid = hashFromQuery(JSON.stringify({ query: r.query, variables: r.variables }));
  const form = { id: qid, query: r.query, variables: r.variables, data: addMetadata(qid, r.data) as object };
  return {
    formulario: renderFormPayload(form, true),
    campo: (ruta: string) => `${qid}---proyectos.${ruta}`,
  };
}
