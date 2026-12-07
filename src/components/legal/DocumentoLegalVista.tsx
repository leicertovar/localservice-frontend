import { idSeccion, type BloqueLegal, type DocumentoLegal } from "@/services/legalService";

/** Convierte correos del texto en enlaces mailto. */
const conEnlaces = (texto: string) =>
  texto.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g).map((parte, i) =>
    i % 2 === 1
      ? <a key={i} href={`mailto:${parte}`} className="text-primary font-medium underline underline-offset-2 [overflow-wrap:anywhere]">{parte}</a>
      : parte,
  );

const Bloques = ({ bloques }: { bloques: BloqueLegal[] }) => (
  <>
    {bloques.map((bloque, i) =>
      bloque.tipo === "parrafo" ? (
        <p key={i} className="text-[15px] leading-relaxed text-muted-foreground">{conEnlaces(bloque.texto)}</p>
      ) : (
        <ul key={i} className="list-disc pl-5 space-y-2 text-[15px] leading-relaxed text-muted-foreground marker:text-primary/60">
          {bloque.items.map((item, j) => (
            <li key={j}>
              {conEnlaces(item.texto)}
              {item.subitems.length > 0 && (
                <ul className="list-[circle] pl-5 mt-2 space-y-1.5">
                  {item.subitems.map((sub, k) => <li key={k}>{conEnlaces(sub)}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      ),
    )}
  </>
);

/** Muestra un documento legal (términos o política de datos) recibido del backend. */
const DocumentoLegalVista = ({ documento }: { documento: DocumentoLegal }) => (
  <article className="space-y-8">
    <div className="space-y-4">
      <Bloques bloques={documento.introduccion} />
    </div>
    {documento.secciones.map((seccion) => (
      <section key={seccion.titulo} id={idSeccion(seccion.titulo)} className="space-y-3 scroll-mt-24">
        <h2 className="text-lg font-bold text-foreground tracking-tight">{seccion.titulo}</h2>
        <Bloques bloques={seccion.bloques} />
      </section>
    ))}
  </article>
);

export default DocumentoLegalVista;
