import { useCallback, useEffect, useState } from "react";
import { api } from "../servicios/api";
import { fecha } from "../servicios/formato";
import type { ParametroGeneral, TasaPension } from "../servicios/tipos";

export function PantallaParametros() {
    const [parametros, setParametros] = useState<ParametroGeneral[]>([]);
    const [tasas, setTasas] = useState<TasaPension[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [aviso, setAviso] = useState<string | null>(null);

    const cargar = useCallback(async () => {
        try {
            const [listaParams, listaTasas] = await Promise.all([
                api.parametros(),
                api.tasasPension(),
            ]);
            setParametros(listaParams);
            setTasas(listaTasas);
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    }, []);

    useEffect(() => {
        void cargar();
    }, [cargar]);

    return (
        <>
            {error && <p className="error">{error}</p>}
            {aviso && <p className="aviso">{aviso}</p>}

            {/* Tarjetas VIP de Reglas de la Casa (Parámetros Generales) */}
            <section className="bloque">
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                        marginBottom: "1rem",
                    }}
                >
                    <h2 style={{ margin: 0 }}>♦ Reglas de la Casa · Tasas Legales Base</h2>
                    <span
                        style={{
                            fontSize: "0.78rem",
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            color: "#f3d37a",
                            border: "1px solid rgba(212, 175, 55, 0.45)",
                            padding: "0.25rem 0.65rem",
                            borderRadius: "999px",
                            background: "rgba(212, 175, 55, 0.08)",
                        }}
                    >
            ✦ Vigencia Normativa Activa
          </span>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                        gap: "1rem",
                    }}
                >
                    {parametros.map((p) => (
                        <TarjetaParametroVIP
                            key={p.codigo}
                            parametro={p}
                            alGuardar={(actualizado) => {
                                setParametros((prev) =>
                                    prev.map((item) => (item.codigo === actualizado.codigo ? actualizado : item))
                                );
                                setAviso(`Regla ${actualizado.codigo} actualizada a ${actualizado.valor}%`);

                                window.dispatchEvent(
                                    new CustomEvent("planillafacil:anfitrion", {
                                        detail: {
                                            estado: "celebrando",
                                            mensaje: `¡Regla ${actualizado.codigo} fijada en ${actualizado.valor}%! Las reglas de la casa están al día.`,
                                            duracion: 3600,
                                        },
                                    })
                                );
                            }}
                            alError={setError}
                        />
                    ))}
                </div>
            </section>

            {/* Tabla de Pagos y Retenciones por AFP */}
            <section className="bloque">
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                        marginBottom: "0.85rem",
                    }}
                >
                    <h2 style={{ margin: 0 }}>♠ Tabla Oficial de Comisiones y Aportes AFP</h2>
                    <span style={{ fontSize: "0.82rem", opacity: 0.85 }}>
            {tasas.length} esquemas previsionales configurados
          </span>
                </div>

                <div className="tabla-contenedor">
                    <table>
                        <thead>
                        <tr>
                            <th>Entidad AFP</th>
                            <th>Esquema</th>
                            <th>Aporte (%)</th>
                            <th>Prima Seguro (%)</th>
                            <th>Comisión (%)</th>
                            <th className="numero">Retención Total</th>
                            <th>Vigente desde</th>
                            <th></th>
                        </tr>
                        </thead>
                        <tbody>
                        {tasas.map((t) => (
                            <FilaTasa
                                key={t.idTasa}
                                tasa={t}
                                alGuardar={(actualizada) => {
                                    setTasas((prev) =>
                                        prev.map((item) => (item.idTasa === actualizada.idTasa ? actualizada : item))
                                    );
                                    const nombreEntidad =
                                        actualizada.entidadPension ?? actualizada.sistemaPension ?? "AFP";
                                    setAviso(
                                        `Tasas de ${nombreEntidad} (${actualizada.tipoComision}) actualizadas`
                                    );

                                    window.dispatchEvent(
                                        new CustomEvent("planillafacil:anfitrion", {
                                            detail: {
                                                estado: "celebrando",
                                                mensaje: `¡Esquema ${actualizada.tipoComision} de ${nombreEntidad} actualizado! Listo para el próximo cálculo.`,
                                                duracion: 3600,
                                            },
                                        })
                                    );
                                }}
                                alError={setError}
                            />
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}

function TarjetaParametroVIP({
                                 parametro,
                                 alGuardar,
                                 alError,
                             }: {
    parametro: ParametroGeneral;
    alGuardar: (p: ParametroGeneral) => void;
    alError: (msg: string | null) => void;
}) {
    const [valor, setValor] = useState(String(parametro.valor));
    const [descripcion, setDescripcion] = useState(parametro.descripcion ?? "");
    const [guardando, setGuardando] = useState(false);

    async function guardar() {
        setGuardando(true);
        alError(null);
        try {
            const res = await api.actualizarParametro(parametro.codigo, Number(valor), descripcion);
            alGuardar(res);
        } catch (e) {
            alError((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    return (
        <article
            className="tarjeta"
            style={{
                display: "grid",
                gap: "0.75rem",
                padding: "1.1rem",
                borderRadius: "12px",
                border: "1px solid rgba(212, 175, 55, 0.45)",
                background: "linear-gradient(160deg, rgba(42, 10, 20, 0.72), rgba(16, 6, 10, 0.85))",
            }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span
            style={{
                fontWeight: 700,
                letterSpacing: "0.06em",
                color: "#f3d37a",
                fontSize: "0.95rem",
            }}
        >
          ✦ {parametro.codigo}
        </span>
                <span
                    style={{
                        fontSize: "1.25rem",
                        fontWeight: 800,
                        color: "#fff1c1",
                        textShadow: "0 0 10px rgba(243, 211, 122, 0.45)",
                    }}
                >
          {Number(valor || 0).toFixed(2)}%
        </span>
            </div>

            <label style={{ display: "grid", gap: "0.25rem", fontSize: "0.82rem" }}>
                <span>Descripción normativa</span>
                <input
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    aria-label={`Descripción de ${parametro.codigo}`}
                />
            </label>

            <div style={{ display: "flex", gap: "0.6rem", alignItems: "flex-end" }}>
                <label style={{ display: "grid", gap: "0.25rem", fontSize: "0.82rem", flex: 1 }}>
                    <span>Porcentaje (%)</span>
                    <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        aria-label={`Porcentaje de ${parametro.codigo}`}
                    />
                </label>

                <button type="button" disabled={guardando} onClick={guardar}>
                    {guardando ? "Guardando..." : "Actualizar"}
                </button>
            </div>

            <small style={{ opacity: 0.72, fontSize: "0.75rem" }}>
                Vigente desde: {parametro.vigenteDesde ? fecha(parametro.vigenteDesde) : "-"}
            </small>
        </article>
    );
}

function FilaTasa({
                      tasa,
                      alGuardar,
                      alError,
                  }: {
    tasa: TasaPension;
    alGuardar: (t: TasaPension) => void;
    alError: (msg: string | null) => void;
}) {
    const [aporte, setAporte] = useState(String(tasa.pctAporte));
    const [prima, setPrima] = useState(String(tasa.pctPrima));
    const [comision, setComision] = useState(String(tasa.pctComision));
    const [guardando, setGuardando] = useState(false);

    const totalDescuento =
        (Number(aporte) || 0) + (Number(prima) || 0) + (Number(comision) || 0);

    async function guardar() {
        setGuardando(true);
        alError(null);
        try {
            const res = await api.actualizarTasaPension(
                tasa.idTasa,
                Number(aporte),
                Number(prima),
                Number(comision)
            );
            alGuardar(res);
        } catch (e) {
            alError((e as Error).message);
        } finally {
            setGuardando(false);
        }
    }

    const nombreAfp = tasa.entidadPension ?? tasa.sistemaPension ?? `AFP #${tasa.idTasa}`;

    return (
        <tr>
            <td>
                <strong>♠ {nombreAfp}</strong>
            </td>
            <td>
                <span className="etiqueta">{tasa.tipoComision}</span>
            </td>
            <td>
                <input
                    className="corto"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={aporte}
                    onChange={(e) => setAporte(e.target.value)}
                    aria-label={`Aporte de ${nombreAfp} ${tasa.tipoComision}`}
                />
            </td>
            <td>
                <input
                    className="corto"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={prima}
                    onChange={(e) => setPrima(e.target.value)}
                    aria-label={`Prima de ${nombreAfp} ${tasa.tipoComision}`}
                />
            </td>
            <td>
                <input
                    className="corto"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={comision}
                    onChange={(e) => setComision(e.target.value)}
                    aria-label={`Comisión de ${nombreAfp} ${tasa.tipoComision}`}
                />
            </td>
            <td className="numero">
                <strong style={{ color: "#f3d37a" }}>{totalDescuento.toFixed(2)}%</strong>
            </td>
            <td>{tasa.vigenteDesde ? fecha(tasa.vigenteDesde) : "-"}</td>
            <td>
                <button type="button" className="secundario" disabled={guardando} onClick={guardar}>
                    {guardando ? "Guardando..." : "Actualizar"}
                </button>
            </td>
        </tr>
    );
}