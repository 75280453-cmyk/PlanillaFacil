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

            <section className="bloque">
                <h2>♦ Parámetros Generales de Ley (ONP y EsSalud)</h2>
                <div className="tabla-contenedor">
                    <table>
                        <thead>
                        <tr>
                            <th>Código</th>
                            <th>Descripción</th>
                            <th>Porcentaje (%)</th>
                            <th>Vigente desde</th>
                            <th></th>
                        </tr>
                        </thead>
                        <tbody>
                        {parametros.map((p) => (
                            <FilaParametro
                                key={p.codigo}
                                parametro={p}
                                alGuardar={(actualizado) => {
                                    setParametros((prev) =>
                                        prev.map((item) => (item.codigo === actualizado.codigo ? actualizado : item))
                                    );
                                    setAviso(`Parámetro ${actualizado.codigo} actualizado a ${actualizado.valor}%`);
                                }}
                                alError={setError}
                            />
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="bloque">
                <h2>♠ Tasas de Comisión y Aporte por AFP</h2>
                <div className="tabla-contenedor">
                    <table>
                        <thead>
                        <tr>
                            <th>AFP</th>
                            <th>Comisión</th>
                            <th>Aporte Obligatorio (%)</th>
                            <th>Prima Seguro (%)</th>
                            <th>Comisión (%)</th>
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
                                    setAviso(`Tasas de ${actualizada.entidadPension ?? actualizada.sistemaPension ?? "AFP"} (${actualizada.tipoComision}) actualizadas`);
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

function FilaParametro({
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
        <tr>
            <td><strong>{parametro.codigo}</strong></td>
            <td>
                <input
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    aria-label={`Descripción de ${parametro.codigo}`}
                />
            </td>
            <td>
                <input
                    className="corto"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    aria-label={`Porcentaje de ${parametro.codigo}`}
                />
            </td>
            <td>{parametro.vigenteDesde ? fecha(parametro.vigenteDesde) : "-"}</td>
            <td>
                <button type="button" className="secundario" disabled={guardando} onClick={guardar}>
                    {guardando ? "Guardando..." : "Actualizar"}
                </button>
            </td>
        </tr>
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
            <td><strong>{nombreAfp}</strong></td>
            <td><span className="etiqueta">{tasa.tipoComision}</span></td>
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
            <td>{tasa.vigenteDesde ? fecha(tasa.vigenteDesde) : "-"}</td>
            <td>
                <button type="button" className="secundario" disabled={guardando} onClick={guardar}>
                    {guardando ? "Guardando..." : "Actualizar"}
                </button>
            </td>
        </tr>
    );
}