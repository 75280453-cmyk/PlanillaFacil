import { useEffect, useState } from "react";
import { soles } from "../servicios/formato";
import type { ResumenMensual } from "../servicios/tipos";

interface DatoTarjeta {
  titulo: string;
  objetivo: number;
  esMoneda: boolean;
  destacada?: boolean;
}

function ContadorCasino({
                          objetivo,
                          esMoneda,
                        }: {
  objetivo: number;
  esMoneda: boolean;
}) {
  const [actual, setActual] = useState(0);
  const [finalizado, setFinalizado] = useState(false);

  useEffect(() => {
    setFinalizado(false);
    const duracion = 850;
    const inicio = performance.now();
    let frameId: number;

    const animar = (ahora: number) => {
      const progreso = Math.min((ahora - inicio) / duracion, 1);
      const curva = 1 - Math.pow(1 - progreso, 3);
      setActual(objetivo * curva);

      if (progreso < 1) {
        frameId = requestAnimationFrame(animar);
      } else {
        setActual(objetivo);
        setFinalizado(true);
      }
    };

    frameId = requestAnimationFrame(animar);
    return () => cancelAnimationFrame(frameId);
  }, [objetivo]);

  const texto = esMoneda ? soles(actual) : String(Math.round(actual));

  return (
      <span className={`tarjeta-valor contador-casino ${finalizado ? "listo" : ""}`}>
      {texto}
    </span>
  );
}

export function TarjetasResumen({ resumen }: { resumen: ResumenMensual }) {
  const datos: DatoTarjeta[] = [
    { titulo: "Boletas", objetivo: resumen.cantidadBoletas, esMoneda: false },
    { titulo: "Remuneraciones", objetivo: resumen.totalRemuneraciones, esMoneda: true },
    { titulo: "Descuentos", objetivo: resumen.totalDescuentos, esMoneda: true },
    { titulo: "Neto a pagar", objetivo: resumen.totalNeto, esMoneda: true, destacada: true },
    { titulo: "EsSalud (empleador)", objetivo: resumen.totalEssalud, esMoneda: true },
  ];

  const costoTotalEmpresa = resumen.totalNeto + resumen.totalDescuentos + resumen.totalEssalud;
  const pctNeto = costoTotalEmpresa > 0 ? (resumen.totalNeto / costoTotalEmpresa) * 100 : 0;
  const pctDescuentos = costoTotalEmpresa > 0 ? (resumen.totalDescuentos / costoTotalEmpresa) * 100 : 0;
  const pctEssalud = costoTotalEmpresa > 0 ? (resumen.totalEssalud / costoTotalEmpresa) * 100 : 0;

  return (
      <>
        <div className="tarjetas">
          {datos.map((d) => (
              <div
                  key={d.titulo}
                  className={`tarjeta ${d.destacada ? "tarjeta-neto-vip" : ""}`}
              >
                <span className="tarjeta-titulo">{d.titulo}</span>
                <ContadorCasino objetivo={d.objetivo} esMoneda={d.esMoneda} />
              </div>
          ))}
        </div>

        {costoTotalEmpresa > 0 && (
            <div
                style={{
                  marginTop: "1rem",
                  padding: "0.9rem 1.1rem",
                  borderRadius: "10px",
                  background: "rgba(18, 6, 10, 0.55)",
                  border: "1px solid rgba(212, 175, 55, 0.35)",
                }}
            >
              <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.5rem",
                    fontSize: "0.85rem",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                  }}
              >
                <strong style={{ color: "#f3d37a", letterSpacing: "0.04em" }}>
                  ♦ DISTRIBUCIÓN DEL PRESUPUESTO MENSUAL
                </strong>
                <span style={{ opacity: 0.9 }}>
              Costo Total Empresa: <strong>{soles(costoTotalEmpresa)}</strong>
            </span>
              </div>

              <div
                  style={{
                    display: "flex",
                    height: "12px",
                    borderRadius: "999px",
                    overflow: "hidden",
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(212, 175, 55, 0.25)",
                  }}
                  aria-label="Distribución porcentual de la planilla"
              >
                <div
                    style={{ width: `${pctNeto}%`, background: "linear-gradient(90deg, #d4af37, #f3d37a)", transition: "width 0.8s ease" }}
                    title={`Neto a pagar: ${pctNeto.toFixed(1)}%`}
                />
                <div
                    style={{ width: `${pctDescuentos}%`, background: "#e11d48", transition: "width 0.8s ease" }}
                    title={`Descuentos de ley: ${pctDescuentos.toFixed(1)}%`}
                />
                <div
                    style={{ width: `${pctEssalud}%`, background: "#10b981", transition: "width 0.8s ease" }}
                    title={`EsSalud empleador: ${pctEssalud.toFixed(1)}%`}
                />
              </div>

              <div
                  style={{
                    display: "flex",
                    gap: "1.25rem",
                    marginTop: "0.55rem",
                    fontSize: "0.8rem",
                    flexWrap: "wrap",
                  }}
              >
            <span>
              <i style={{ display: "inline-block", width: 9, height: 9, borderRadius: "50%", background: "#f3d37a", marginRight: 6 }} />
              Neto trabajadores: <strong>{pctNeto.toFixed(1)}%</strong>
            </span>
                <span>
              <i style={{ display: "inline-block", width: 9, height: 9, borderRadius: "50%", background: "#e11d48", marginRight: 6 }} />
              Retenciones AFP/ONP: <strong>{pctDescuentos.toFixed(1)}%</strong>
            </span>
                <span>
              <i style={{ display: "inline-block", width: 9, height: 9, borderRadius: "50%", background: "#10b981", marginRight: 6 }} />
              Aporte EsSalud: <strong>{pctEssalud.toFixed(1)}%</strong>
            </span>
              </div>
            </div>
        )}
      </>
  );
}