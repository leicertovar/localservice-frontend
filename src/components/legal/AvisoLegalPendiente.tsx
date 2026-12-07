import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { guardarPerfilUsuario, logout, obtenerPerfilUsuario } from "@/services/authService";
import { aceptarDocumentosLegales, type DocumentoLegalId } from "@/services/legalService";

/**
 * Pide aceptar los términos y la política vigentes cuando faltan: cuentas creadas con Google,
 * usuarios anteriores a los documentos o una versión nueva. No se puede cerrar sin aceptar.
 */
const AvisoLegalPendiente = () => {
  const [pendientes, setPendientes] = useState<DocumentoLegalId[]>(
    () => (obtenerPerfilUsuario()?.legal_pendiente as DocumentoLegalId[] | undefined) ?? [],
  );
  const [acepta, setAcepta] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const { toast } = useToast();

  if (pendientes.length === 0) return null;

  const aceptar = async () => {
    setEnviando(true);
    try {
      const quedan = await aceptarDocumentosLegales(pendientes);
      const perfil = obtenerPerfilUsuario();
      if (perfil) guardarPerfilUsuario({ ...perfil, legal_pendiente: quedan });
      setPendientes(quedan);
    } catch {
      toast({ title: "No pudimos guardar tu aceptación", description: "Inténtalo de nuevo.", variant: "destructive" });
    } finally {
      setEnviando(false);
    }
  };

  const salir = async () => {
    await logout().catch(() => undefined);
    window.location.href = "/login";
  };

  const soloPolitica = pendientes.length === 1 && pendientes[0] === "privacidad";
  const soloTerminos = pendientes.length === 1 && pendientes[0] === "terminos";

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="aviso-legal-titulo"
        className="w-full max-w-md rounded-2xl bg-card border border-border shadow-xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <span className="size-10 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h2 id="aviso-legal-titulo" className="text-lg font-bold text-foreground">
              {soloPolitica ? "Actualizamos nuestra política de datos" : soloTerminos ? "Actualizamos nuestros términos" : "Antes de continuar"}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Para seguir usando LocalService necesitamos que aceptes estos documentos.
            </p>
          </div>
        </div>

        <label className="flex items-start gap-3 text-sm text-foreground cursor-pointer">
          <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)}
            className="mt-0.5 size-4 accent-[hsl(var(--primary))]" />
          <span>
            Acepto {!soloPolitica && <a href="/terminos" target="_blank" rel="noreferrer" className="text-primary font-semibold underline underline-offset-2">los Términos y Condiciones</a>}
            {!soloPolitica && !soloTerminos && " y "}
            {!soloTerminos && <a href="/privacidad" target="_blank" rel="noreferrer" className="text-primary font-semibold underline underline-offset-2">la Política de Tratamiento de Datos</a>}
          </span>
        </label>

        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <Button variant="ghost" onClick={salir} disabled={enviando}>Cerrar sesión</Button>
          <Button onClick={aceptar} disabled={!acepta || enviando}>{enviando ? "Guardando…" : "Aceptar y continuar"}</Button>
        </div>
      </div>
    </div>
  );
};

export default AvisoLegalPendiente;
