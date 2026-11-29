import { useCallback, useEffect, useState } from "react";
import { AbrirPeriodo } from "../componentes/AbrirPeriodo";
import { SelloCierrePeriodo } from "../componentes/SelloCierrePeriodo";
import { TablaAsistencias } from "../componentes/TablaAsistencias";
import { TablaBoletas } from "../componentes/TablaBoletas";
import { TarjetasResumen } from "../componentes/TarjetasResumen";
import { api } from "../servicios/api";
import { nombrePeriodo, soles } from "../servicios/formato";
import type { Asistencia, Boleta, Periodo, ResumenMensual, Trabajador } from "../servicios/tipos";

function ordenar(periodos: Periodo[]): Periodo[] {
  return [...periodos].sort((a, b) => b.anio * 12 + b.mes - (a.anio * 12 + a.mes));
}

export function PantallaPlanilla() {
  const [periodos, setPeriodos] = useState<Periodo[]>([]);
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [idPeriodo, setIdPeriodo] = useState<number | null>(null);
  const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [resumen, setResumen] = useState<ResumenMensual | null>(null);
  const [detalleListo, setDetalleListo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [mostrarNuevoPeriodo, setMostrarNuevoPeriodo] = useState(false);
  const [periodoRecienSellado, setPeriodoRecienSellado] = useState<string | null>(null);

  const periodo = periodos.find((p) => p.idPeriodo === idPeriodo) ?? null;
  const cerrado = periodo?.estado === "CERRADO";
  const hayAbierto = periodos.some((p) => p.estado === "ABIERTO");

  useEffect(() => {
    async function inicio() {
      try {
        const [listaPeriodos, listaTrabajadores] = await Promise.all([api.periodos(), api.trabajadores()]);
        const ordenados = ordenar(listaPeriodos);
        setPeriodos(ordenados);
        setTrabajadores(listaTrabajadores);
        setIdPeriodo(ordenados[0]?.idPeriodo ?? null);
      } catch (e) {
        setError((e as Error).message);
      }
    }
    void inicio();
  }, []);

  const cargarPeriodo = useCallback(async (id: number) => {
    setDetalleListo(false);
    try {
      const [listaAsistencias, listaBoletas] = await Promise.all([api.asistencias(id), api.boletas(id)]);
      setAsistencias(listaAsistencias);
      setBoletas(listaBoletas);
      setResumen(listaBoletas.length > 0 ? await api.resumen(id) : null);
      setError(null);
      setDetalleListo(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    if (idPeriodo !== null) void cargarPeriodo(idPeriodo);
  }, [idPeriodo, cargarPeriodo]);

  function periodoAbierto(nuevo: Periodo) {
    setPeriodos((actuales) => ordenar([...actuales, nuevo]));
    setIdPeriodo(nuevo.idPeriodo);
    setMostrarNuevoPeriodo(false);
    const etiqueta = nombrePeriodo(nuevo.anio, nuevo.mes);
    setAviso(`Se abrió ${etiqueta}`);

    window.dispatchEvent(
        new CustomEvent("planillafacil:anfitrion", {
          detail: {
            estado: "saludando",
            mensaje: `¡Mesa abierta para ${etiqueta}! Todo listo para registrar asistencias.`,
            duracion: 3800,
          },
        })
    );
  }

  async function calcular() {
    if (idPeriodo === null) return;
    setOcupado(true);
    setAviso(null);
    try {
      const generadas = await api.calcularPlanilla(idPeriodo);
      setBoletas(generadas);
      setResumen(await api.resumen(idPeriodo));
      setError(null);
      setAviso(`Planilla calculada: ${generadas.length} boleta(s)`);

      window.dispatchEvent(
          new CustomEvent("planillafacil:anfitrion", {
            detail: {
              estado: "celebrando",
              mensaje: `¡Jugada perfecta! Se calcularon ${generadas.length} boleta(s) sin errores.`,
              duracion: 4000,
            },
          })
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  async function cerrar() {
    if (periodo === null) return;
    if (!window.confirm(`¿Cerrar ${nombrePeriodo(periodo.anio, periodo.mes)}? Ya no se podrá modificar.`)) return;
    setOcupado(true);
    try {
      const actualizado = await api.cerrarPeriodo(periodo.idPeriodo);
      setPeriodos((actuales) => actuales.map((p) => (p.idPeriodo === actualizado.idPeriodo ? actualizado : p)));
      setError(null);
      const etiquetaMes = nombrePeriodo(actualizado.anio, actualizado.mes);
      setAviso(`Se cerró ${etiquetaMes}`);
      setPeriodoRecienSellado(etiquetaMes);

      window.dispatchEvent(
          new CustomEvent("planillafacil:anfitrion", {
            detail: {
              estado: "celebrando",
              mensaje: `¡Período de ${etiquetaMes} sellado y cerrado con broche de oro!`,
              duracion: 4500,
            },
          })
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  function imprimirReporteConsolidado() {
    if (!periodo || !resumen || boletas.length === 0) return;
    const titulo = `Reporte Consolidado de Planilla - ${nombrePeriodo(periodo.anio, periodo.mes)}`;
    const ventana = window.open("", "_blank", "width=900,height=700");
    if (!ventana) {
      setError("El navegador bloqueó la ventana emergente del reporte.");
      return;
    }
    const filas = boletas
        .map(
            (b, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${b.dni ?? "-"}</td>
            <td>${b.trabajador}</td>
            <td class="num">${soles(b.remuneracionBruta)}</td>
            <td class="num">${soles(b.totalDescuentos)}</td>
            <td class="num"><strong>${soles(b.netoPagar)}</strong></td>
            <td class="num">${soles(b.aporteEssalud)}</td>
          </tr>`
        )
        .join("");

    ventana.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${titulo}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111; margin: 24px; }
    h1 { font-size: 18px; margin: 0 0 4px; }
    p.sub { color: #555; margin: 0 0 16px; font-size: 13px; }
    .resumen { display: flex; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
    .caja { border: 1px solid #ccc; border-radius: 6px; padding: 8px 14px; }
    .caja span { display: block; font-size: 11px; color: #555; }
    .caja strong { font-size: 15px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
    th { background: #f3f4f6; }
    td.num, th.num { text-align: right; }
    tfoot td { font-weight: bold; background: #f9fafb; }
  </style>
</head>
<body>
  <h1>PlanillaFácil — ${titulo}</h1>
  <p class="sub">Estado del período: ${periodo.estado} · Fecha de emisión: ${new Date().toLocaleDateString("es-PE")}</p>
  <div class="resumen">
    <div class="caja"><span>Boletas</span><strong>${resumen.cantidadBoletas}</strong></div>
    <div class="caja"><span>Total Bruto</span><strong>${soles(resumen.totalRemuneraciones)}</strong></div>
    <div class="caja"><span>Total Descuentos</span><strong>${soles(resumen.totalDescuentos)}</strong></div>
    <div class="caja"><span>Total Neto a Pagar</span><strong>${soles(resumen.totalNeto)}</strong></div>
    <div class="caja"><span>Aporte EsSalud</span><strong>${soles(resumen.totalEssalud)}</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>DNI</th>
        <th>Trabajador</th>
        <th class="num">Bruto</th>
        <th class="num">Descuentos</th>
        <th class="num">Neto a Pagar</th>
        <th class="num">EsSalud</th>
      </tr>
    </thead>
    <tbody>${filas}</tbody>
    <tfoot>
      <tr>
        <td colspan="3">TOTALES CONSOLIDADOS</td>
        <td class="num">${soles(resumen.totalRemuneraciones)}</td>
        <td class="num">${soles(resumen.totalDescuentos)}</td>
        <td class="num">${soles(resumen.totalNeto)}</td>
        <td class="num">${soles(resumen.totalEssalud)}</td>
      </tr>
    </tfoot>
  </table>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
    ventana.document.close();
  }

  return (
      <>
        {error && <p className="error">{error}</p>}
        {aviso && <p className="aviso">{aviso}</p>}

        <section className="bloque">
          <h2>♦ Período Contable</h2>
          <div className="en-linea">
            {periodos.length > 0 && (
                <select
                    aria-label="Seleccionar período"
                    value={idPeriodo ?? ""}
                    onChange={(e) => {
                      setAviso(null);
                      setIdPeriodo(Number(e.target.value));
                    }}
                >
                  {periodos.map((p) => (
                      <option key={p.idPeriodo} value={p.idPeriodo}>
                        {nombrePeriodo(p.anio, p.mes)} ({p.estado === "ABIERTO" ? "abierto" : "cerrado"})
                      </option>
                  ))}
                </select>
            )}
            {periodo && !cerrado && (
                <button type="button" className="secundario" disabled={ocupado} onClick={cerrar}>
                  Cerrar período
                </button>
            )}
            {periodo && <span className={`estado estado-${periodo.estado}`}>{periodo.estado}</span>}

            {hayAbierto && (
                <button
                    type="button"
                    className="secundario"
                    onClick={() => setMostrarNuevoPeriodo((prev) => !prev)}
                >
                  {mostrarNuevoPeriodo ? "Ocultar formulario" : "+ Abrir otro mes"}
                </button>
            )}
          </div>

          {(!hayAbierto || mostrarNuevoPeriodo) && <AbrirPeriodo alAbrir={periodoAbierto} />}
        </section>

        {periodo && detalleListo && (
            <>
              <section className="bloque">
                <h2>♠ Asistencias de {nombrePeriodo(periodo.anio, periodo.mes)}</h2>
                <TablaAsistencias
                    idPeriodo={periodo.idPeriodo}
                    cerrado={cerrado}
                    trabajadores={trabajadores}
                    asistencias={asistencias}
                />
              </section>

              <section className="bloque">
                <h2>♥ Planilla y Boletas</h2>
                <div className="en-linea">
                  <button type="button" disabled={cerrado || ocupado || trabajadores.length === 0} onClick={calcular}>
                    {ocupado ? "Calculando…" : boletas.length > 0 ? "Recalcular planilla" : "Calcular planilla"}
                  </button>
                  {boletas.length > 0 && resumen && (
                      <button type="button" className="secundario" onClick={imprimirReporteConsolidado}>
                        Imprimir / PDF Reporte Mensual
                      </button>
                  )}
                  {!cerrado && <span className="nota">Si cambia las asistencias, vuelva a calcular.</span>}
                </div>
                {resumen && <TarjetasResumen resumen={resumen} />}
                <TablaBoletas boletas={boletas} />
              </section>
            </>
        )}

        {periodos.length === 0 && !error && (
            <p className="vacio">Todavía no hay períodos registrados. Abra el mes actual para comenzar.</p>
        )}

        <SelloCierrePeriodo
            nombreMes={periodoRecienSellado}
            alCerrar={() => setPeriodoRecienSellado(null)}
        />
      </>
  );
}