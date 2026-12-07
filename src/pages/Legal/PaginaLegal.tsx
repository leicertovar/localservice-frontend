import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import DocumentoLegalVista from "@/components/legal/DocumentoLegalVista";
import { idSeccion, obtenerDocumentoLegal, type DocumentoLegal, type DocumentoLegalId } from "@/services/legalService";

const fechaLarga = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

/** /terminos y /privacidad: páginas públicas con el documento vigente. */
const PaginaLegal = ({ documento }: { documento: DocumentoLegalId }) => {
  const [datos, setDatos] = useState<DocumentoLegal | null>(null);
  const [error, setError] = useState(false);
  const { key } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setDatos(null);
    setError(false);
    obtenerDocumentoLegal(documento).then(setDatos).catch(() => setError(true));
  }, [documento]);

  useEffect(() => {
    if (datos) document.title = `${datos.titulo} · LocalService`;
  }, [datos]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [key]);

  const otro: DocumentoLegalId = documento === "terminos" ? "privacidad" : "terminos";

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" aria-label="Ir al inicio"><Logo /></Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10 lg:grid lg:grid-cols-[220px_1fr] lg:gap-12">
        <aside className="hidden lg:block">
          {datos && (
            <nav aria-label="Contenido" className="sticky top-24 space-y-1 text-sm">
              <p className="font-semibold text-foreground mb-2">Contenido</p>
              {datos.secciones.map((s) => (
                <a key={s.titulo} href={`#${idSeccion(s.titulo)}`} className="block py-1 text-muted-foreground hover:text-primary transition-colors">
                  {s.titulo}
                </a>
              ))}
            </nav>
          )}
        </aside>

        <div className="min-w-0 max-w-3xl">
          <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-6">
            <ArrowLeft className="size-4" /> Volver
          </button>

          {error && <p className="text-muted-foreground">No pudimos cargar el documento. Revisa tu conexión e inténtalo de nuevo.</p>}
          {!datos && !error && (
            <div className="space-y-4 animate-pulse" aria-label="Cargando">
              <div className="h-9 w-3/4 rounded-lg bg-muted" />
              <div className="h-4 w-1/3 rounded bg-muted" />
              <div className="h-32 rounded-lg bg-muted" />
            </div>
          )}
          {datos && (
            <>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{datos.titulo}</h1>
              <p className="mt-2 mb-8 text-sm text-muted-foreground">Vigente desde el {fechaLarga(datos.vigente_desde)}</p>
              <DocumentoLegalVista documento={datos} />
              <p className="mt-12 pt-6 border-t border-border/60 text-sm text-muted-foreground">
                Consulta también {otro === "privacidad"
                  ? <Link to="/privacidad" className="text-primary font-semibold">la Política de Tratamiento de Datos</Link>
                  : <Link to="/terminos" className="text-primary font-semibold">los Términos y Condiciones</Link>}.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default PaginaLegal;
