import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Bot, CheckCircle, Eye, FileText, RefreshCw, ShieldAlert, ShieldCheck, UserCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { storageUrl } from "@/lib/api";
import { aprobarProveedorAdmin, rechazarProveedorAdmin } from "@/services/authService";
import {
  listarVerificaciones,
  reevaluarVerificacion,
  type CasoVerificacion,
  type EstadoVerificacion,
  type Gravedad,
  type RespuestaVerificaciones,
} from "@/services/verificacionService";

const FILTROS: { estado: EstadoVerificacion; etiqueta: string }[] = [
  { estado: "revision_manual", etiqueta: "Revisión manual" },
  { estado: "pendiente", etiqueta: "Analizando" },
  { estado: "rechazado", etiqueta: "Rechazados por la IA" },
  { estado: "verificado", etiqueta: "Verificados" },
];

const NOMBRE_ESTADO: Record<EstadoVerificacion, string> = {
  revision_manual: "Revisión manual",
  pendiente: "Analizando",
  rechazado: "Rechazado",
  verificado: "Verificado",
};

const ESTILO_GRAVEDAD: Record<Gravedad, string> = {
  alta: "bg-destructive/10 text-destructive border-destructive/30",
  media: "bg-warning/10 text-warning border-warning/30",
  baja: "bg-muted text-muted-foreground border-border",
};

const esImagen = (url: string) => /\.(jpg|jpeg|png|webp)$/i.test(url.split("?")[0]) || /[?&]formato=(jpg|png)(&|$)/.test(url);

const fecha = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" }) : "—";

/** Puntaje de la IA con el color de su rango (umbrales 85 / 50). */
const Puntaje = ({ valor, grande = false }: { valor: number | null; grande?: boolean }) => {
  if (valor == null) {
    return <span className={`inline-flex items-center justify-center rounded-xl bg-muted text-muted-foreground font-semibold ${grande ? "size-16 text-sm" : "size-12 text-xs"}`}>—</span>;
  }
  const color = valor >= 85 ? "bg-success/10 text-success border-success/30" : valor >= 50 ? "bg-warning/10 text-warning border-warning/30" : "bg-destructive/10 text-destructive border-destructive/30";
  return (
    <span className={`inline-flex flex-col items-center justify-center rounded-xl border font-bold tabular-nums ${color} ${grande ? "size-16 text-xl" : "size-12 text-base"}`}
      title="Puntaje de confianza de la IA (0–100)">
      {Math.round(valor)}
      <span className="text-[9px] font-medium opacity-80 -mt-0.5">/100</span>
    </span>
  );
};

const Motivo = ({ m }: { m: { descripcion: string; gravedad: Gravedad } }) => (
  <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${ESTILO_GRAVEDAD[m.gravedad]}`}>
    {m.gravedad === "alta" && <ShieldAlert className="size-3" />}
    {m.descripcion}
  </span>
);

const soloDigitos = (v: string | null | undefined) => (v ?? "").replace(/\D/g, "");

interface Props {
  /** Se llama al aprobar o rechazar, para refrescar el resto del panel. */
  onCambio: () => void;
}

/**
 * Panel del administrador · Verificación de proveedores con el agente de IA.
 * Los casos dudosos (revisión manual) se abren por defecto, cada uno con su puntaje y el motivo.
 */
const VerificacionIASection = ({ onCambio }: Props) => {
  const { toast } = useToast();
  const [estado, setEstado] = useState<EstadoVerificacion>("revision_manual");
  const [datos, setDatos] = useState<RespuestaVerificaciones | null>(null);
  const [cargando, setCargando] = useState(true);
  const [caso, setCaso] = useState<CasoVerificacion | null>(null);
  const [nota, setNota] = useState("");
  const [ocupado, setOcupado] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      setDatos(await listarVerificaciones(estado));
    } catch (err: any) {
      toast({ title: "No se pudieron cargar las verificaciones", description: err.response?.data?.mensaje, variant: "destructive" });
    } finally {
      setCargando(false);
    }
  }, [estado, toast]);

  useEffect(() => {
    setCargando(true);
    cargar();
  }, [cargar]);

  // Mientras haya casos analizándose, se actualiza solo
  useEffect(() => {
    if (!datos?.conteos.pendiente) return;
    const t = setInterval(cargar, 8000);
    return () => clearInterval(t);
  }, [datos?.conteos.pendiente, cargar]);

  const accion = async (nombre: string, fn: () => Promise<unknown>, exito: { title: string; description?: string }) => {
    setOcupado(nombre);
    try {
      await fn();
      toast(exito);
      setCaso(null);
      setNota("");
      await cargar();
      onCambio();
    } catch (err: any) {
      toast({ title: "No se pudo completar", description: err.response?.data?.mensaje || "Inténtalo de nuevo.", variant: "destructive" });
    } finally {
      setOcupado(null);
    }
  };

  const aprobar = (c: CasoVerificacion) =>
    accion("aprobar", () => aprobarProveedorAdmin(c.usuario.id), { title: "Proveedor verificado", description: "Se activó su cuenta y se le envió un correo." });
  const rechazar = (c: CasoVerificacion) =>
    accion("rechazar", () => rechazarProveedorAdmin(c.usuario.id, nota || undefined), { title: "Solicitud rechazada", description: "Se notificó al proveedor y se eliminó la cuenta." });
  const reevaluar = (c: CasoVerificacion) =>
    accion("reevaluar", async () => toast({ title: "Evaluando de nuevo", description: await reevaluarVerificacion(c.id) }), { title: "Listo" });

  const modo = datos?.modo;
  const acuerdo = datos?.acuerdo;

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Verificación de proveedores</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {modo === "sombra" && "Modo sombra: la IA evalúa y recomienda; tú decides todos los casos."}
            {modo === "automatico" && "Modo automático: la IA aprueba sola los casos claros; aquí llegan los dudosos."}
            {modo === "apagado" && "La IA está apagada: revisas todas las solicitudes."}
          </p>
        </div>
        {modo === "sombra" && acuerdo && (
          <div className="rounded-xl border bg-card px-4 py-3 text-sm min-w-[240px]">
            <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5"><Bot className="size-3.5" />Acuerdo IA / administrador</p>
            {acuerdo.total === 0 ? (
              <p className="text-muted-foreground mt-1">Aún no hay decisiones para comparar.</p>
            ) : (
              <>
                <p className="text-2xl font-bold text-foreground tabular-nums mt-0.5">{acuerdo.porcentaje}%</p>
                <p className="text-xs text-muted-foreground">
                  de {acuerdo.total} decisiones · aprobados {acuerdo.aprobados.porcentaje ?? "—"}% ({acuerdo.aprobados.total}) · rechazados {acuerdo.rechazados.porcentaje ?? "—"}% ({acuerdo.rechazados.total})
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Estado de la verificación">
        {FILTROS.map(f => (
          <button key={f.estado} role="tab" aria-selected={estado === f.estado} onClick={() => setEstado(f.estado)}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${estado === f.estado ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground hover:text-foreground"}`}>
            {f.etiqueta}
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${estado === f.estado ? "bg-white/20" : "bg-muted"}`}>{datos?.conteos[f.estado] ?? 0}</span>
          </button>
        ))}
      </div>

      {cargando ? (
        <div className="grid gap-3" aria-label="Cargando">
          {[0, 1].map(i => <div key={i} className="h-24 rounded-xl border bg-card animate-pulse" />)}
        </div>
      ) : !datos?.verificaciones.length ? (
        <div className="bg-card rounded-xl border p-8 text-center">
          <CheckCircle className="w-12 h-12 text-success mx-auto mb-3" />
          <p className="text-foreground font-medium text-lg">Nada por aquí</p>
          <p className="text-sm text-muted-foreground mt-1">No hay solicitudes en “{NOMBRE_ESTADO[estado]}”.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {datos.verificaciones.map(c => (
            <div key={c.id} className="bg-card rounded-xl border p-4 sm:p-5 hover:shadow-sm transition-shadow">
              <div className="flex flex-col sm:flex-row gap-4">
                <Puntaje valor={c.puntuacion_ia} />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-foreground">{c.usuario.nombre}</h3>
                    {c.categoria && <Badge variant="outline" className="text-[10px]">{c.categoria}</Badge>}
                    {c.recomendacion_ia && c.estado !== c.recomendacion_ia && (
                      <Badge variant="secondary" className="text-[10px] gap-1"><Bot className="size-3" />La IA recomienda: {NOMBRE_ESTADO[c.recomendacion_ia]}</Badge>
                    )}
                    {c.decision === "automatica" && <Badge variant="secondary" className="text-[10px] gap-1"><Bot className="size-3" />Decidido por la IA</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{c.usuario.email} · registrado el {fecha(c.registrado_en)}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {!c.autoriza_ia && <Motivo m={{ descripcion: "No autorizó la IA: revisión manual", gravedad: "baja" }} />}
                    {c.estado === "pendiente" && <Motivo m={{ descripcion: "La IA está analizando los documentos…", gravedad: "baja" }} />}
                    {c.motivos.slice(0, 3).map(m => <Motivo key={m.codigo} m={m} />)}
                    {c.motivos.length > 3 && <span className="text-[11px] text-muted-foreground self-center">+{c.motivos.length - 3} más</span>}
                  </div>
                </div>
                <div className="flex sm:flex-col gap-2 sm:items-end shrink-0">
                  <Button size="sm" className="gap-1" onClick={() => setCaso(c)}><Eye className="w-4 h-4" />Revisar</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={caso !== null} onOpenChange={open => { if (!open) { setCaso(null); setNota(""); } }}>
        <DialogContent className="sm:max-w-4xl max-h-[92vh] overflow-y-auto">
          {caso && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-4">
                  <Puntaje valor={caso.puntuacion_ia} grande />
                  <div className="min-w-0">
                    <DialogTitle>{caso.usuario.nombre}</DialogTitle>
                    <DialogDescription className="mt-1">
                      {caso.categoria || "Proveedor"} · {NOMBRE_ESTADO[caso.estado]}
                      {caso.recomendacion_ia && <> · la IA recomienda <strong>{NOMBRE_ESTADO[caso.recomendacion_ia].toLowerCase()}</strong></>}
                      {caso.evaluado_ia_en && <> · evaluado el {fecha(caso.evaluado_ia_en)}</>}
                    </DialogDescription>
                    <p className="text-xs text-muted-foreground mt-1">{caso.usuario.email}{caso.usuario.telefono ? ` · ${caso.usuario.telefono}` : ""}</p>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-5 py-1">
                {/* Motivos */}
                <section className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Motivos</h4>
                  {!caso.autoriza_ia ? (
                    <p className="text-sm text-muted-foreground">El proveedor no autorizó el análisis con IA. Revisa los documentos manualmente.</p>
                  ) : caso.motivos.length === 0 && !caso.error_ia ? (
                    <p className="text-sm text-success flex items-center gap-1.5"><ShieldCheck className="size-4" />La IA no encontró problemas.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {caso.motivos.map(m => (
                        <li key={m.codigo} className="flex items-start gap-2 text-sm">
                          <span className={`mt-0.5 shrink-0 rounded border px-1.5 text-[10px] font-semibold uppercase ${ESTILO_GRAVEDAD[m.gravedad]}`}>{m.gravedad}</span>
                          <span className="text-foreground">{m.descripcion}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {caso.autoriza_ia && caso.error_ia && (
                    <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm space-y-1.5">
                      <p className="font-medium text-foreground flex items-center gap-1.5"><AlertTriangle className="size-4 text-warning" />La IA no pudo evaluar este caso</p>
                      {caso.error_ayuda && <p className="text-foreground">{caso.error_ayuda}</p>}
                      <p className="text-xs text-muted-foreground font-mono break-words">{caso.error_ia}</p>
                    </div>
                  )}
                </section>

                {/* Registro / Teléfono / IA */}
                <section className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Datos de identidad</h4>
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/60 text-xs text-muted-foreground">
                        <tr>
                          <th className="text-left font-medium px-3 py-2">Fuente</th>
                          <th className="text-left font-medium px-3 py-2">Nombre</th>
                          <th className="text-left font-medium px-3 py-2">Número</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { fuente: "Registro (lo que escribió)", lectura: caso.comparacion.registro },
                          { fuente: caso.comparacion.telefono ? `Teléfono (${caso.comparacion.telefono.fuente === "mrz" ? "MRZ" : "código PDF417"})` : "Teléfono", lectura: caso.comparacion.telefono },
                          { fuente: "IA (Gemini)", lectura: caso.comparacion.ia },
                        ].map(({ fuente, lectura }) => {
                          const distinto = lectura?.numero && caso.comparacion.registro.numero && soloDigitos(lectura.numero) !== soloDigitos(caso.comparacion.registro.numero);
                          return (
                            <tr key={fuente} className="border-t">
                              <td className="px-3 py-2 text-muted-foreground whitespace-nowrap">{fuente}</td>
                              <td className="px-3 py-2 text-foreground">{lectura?.nombre || <span className="text-muted-foreground">Sin lectura</span>}</td>
                              <td className={`px-3 py-2 tabular-nums whitespace-nowrap ${distinto ? "text-destructive font-semibold" : "text-foreground"}`}>
                                {lectura?.numero || <span className="text-muted-foreground">—</span>}
                                {distinto && <span className="ml-1.5 text-[10px] font-medium">no coincide</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Documentos */}
                <section className="space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Documentos</h4>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { etiqueta: caso.documentos.cedula_reverso ? "Cédula · frente" : "Cédula", url: caso.documentos.cedula_frente },
                      ...(caso.documentos.cedula_reverso ? [{ etiqueta: "Cédula · reverso", url: caso.documentos.cedula_reverso }] : []),
                      { etiqueta: "RUT", url: caso.documentos.rut },
                      { etiqueta: "Diploma o certificación", url: caso.documentos.diploma },
                    ].map(({ etiqueta, url }) => (
                      <figure key={etiqueta} className="space-y-1.5">
                        <figcaption className="text-xs font-medium text-muted-foreground">{etiqueta}</figcaption>
                        {!url ? (
                          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-xs font-medium">
                            <AlertTriangle className="w-4 h-4" />No cargado
                          </div>
                        ) : esImagen(url) ? (
                          <a href={storageUrl(url)} target="_blank" rel="noopener noreferrer" title="Abrir en tamaño completo">
                            <img src={storageUrl(url)} alt={etiqueta} className="w-full h-48 rounded-lg border object-contain bg-muted" />
                          </a>
                        ) : (
                          <a href={storageUrl(url)} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 h-48 justify-center bg-muted rounded-lg border text-sm font-medium text-primary hover:bg-muted/70">
                            <FileText className="w-5 h-5" />Abrir PDF ↗
                          </a>
                        )}
                      </figure>
                    ))}
                  </div>
                </section>

                {caso.estado !== "verificado" && (
                  <section className="space-y-2">
                    <Label htmlFor="nota-rechazo" className="text-sm font-medium">Nota de rechazo (opcional)</Label>
                    <Textarea id="nota-rechazo" placeholder="El proveedor la recibe por correo…" value={nota}
                      onChange={e => setNota(e.target.value)} className="rounded-xl resize-none" rows={2} />
                  </section>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-between pt-2 border-t">
                <Button variant="outline" className="gap-1.5" disabled={!caso.autoriza_ia || ocupado !== null || caso.estado === "pendiente"}
                  title={caso.autoriza_ia ? "La IA analiza de nuevo los documentos" : "El proveedor no autorizó la IA"}
                  onClick={() => reevaluar(caso)}>
                  <RefreshCw className={`size-4 ${ocupado === "reevaluar" ? "animate-spin" : ""}`} />Volver a evaluar
                </Button>
                {caso.estado !== "verificado" && (
                  <div className="flex flex-col-reverse sm:flex-row gap-2">
                    <Button variant="outline" className="gap-1.5 text-destructive hover:bg-destructive/10" disabled={ocupado !== null}
                      title="Notifica al proveedor y elimina la cuenta" onClick={() => rechazar(caso)}>
                      <XCircle className="size-4" />Rechazar y eliminar
                    </Button>
                    <Button className="gap-1.5 bg-success hover:bg-success/90" disabled={ocupado !== null} onClick={() => aprobar(caso)}>
                      <UserCheck className="size-4" />{caso.estado === "rechazado" ? "Revertir y aprobar" : "Aprobar"}
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VerificacionIASection;
