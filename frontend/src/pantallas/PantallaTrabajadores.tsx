import { useCallback, useEffect, useState } from "react";
import { CredencialElencoVIP } from "../componentes/CredencialElencoVIP";
import { FormularioTrabajador } from "../componentes/FormularioTrabajador";
import { TablaTrabajadores } from "../componentes/TablaTrabajadores";
import { api } from "../servicios/api";
import type { SistemaPension, Trabajador } from "../servicios/tipos";

export function PantallaTrabajadores() {
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [sistemas, setSistemas] = useState<SistemaPension[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<Trabajador | null>(null);
  const [idSeleccionado, setIdSeleccionado] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const [lista, tiposPension] = await Promise.all([api.trabajadores(), api.sistemasPension()]);
      setTrabajadores(lista);
      setSistemas(tiposPension);
      setIdSeleccionado((actual) =>
          lista.some((t) => t.id === actual) ? actual : (lista[0]?.id ?? null)
      );
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  function guardado(t: Trabajador, eraNuevo: boolean) {
    setEditando(null);
    setIdSeleccionado(t.id);
    const textoAviso = eraNuevo
        ? `Se registró a ${t.nombres} ${t.apellidos}`
        : `Se actualizó a ${t.nombres} ${t.apellidos}`;
    setAviso(textoAviso);

    window.dispatchEvent(
        new CustomEvent("planillafacil:anfitrion", {
          detail: {
            estado: "celebrando",
            mensaje: eraNuevo
                ? `¡Bienvenido al elenco, ${t.nombres} ${t.apellidos}!`
                : `Ficha de ${t.nombres} ${t.apellidos} actualizada con éxito.`,
            duracion: 3800,
          },
        })
    );

    void cargar();
  }

  const termino = busqueda.trim().toLowerCase();
  const filtrados = termino
      ? trabajadores.filter(
          (t) =>
              t.dni.includes(termino) ||
              `${t.nombres} ${t.apellidos}`.toLowerCase().includes(termino) ||
              `${t.apellidos} ${t.nombres}`.toLowerCase().includes(termino)
      )
      : trabajadores;

  const trabajadorEnCartelera =
      editando ?? filtrados.find((t) => t.id === idSeleccionado) ?? filtrados[0] ?? null;

  return (
      <>
        {error && <p className="error">{error}</p>}
        {aviso && <p className="aviso">{aviso}</p>}

        <div className="dos-columnas">
          <section>
            <div className="en-linea" style={{ justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <h2 style={{ margin: 0 }}>
                Trabajadores activos ({filtrados.length}{termino ? ` de ${trabajadores.length}` : ""})
              </h2>
              <div className="en-linea">
                <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por DNI o nombre..."
                    aria-label="Buscar trabajador por DNI o nombre"
                />
                {busqueda && (
                    <button type="button" className="secundario" onClick={() => setBusqueda("")}>
                      Limpiar
                    </button>
                )}
              </div>
            </div>

            {termino && filtrados.length === 0 ? (
                <p className="vacio">No se encontró ningún trabajador con "{busqueda}".</p>
            ) : (
                <TablaTrabajadores
                    trabajadores={filtrados}
                    idEditando={editando?.id ?? null}
                    idSeleccionado={trabajadorEnCartelera?.id ?? null}
                    alSeleccionar={(t) => setIdSeleccionado(t.id)}
                    alEditar={(t) => {
                      setAviso(null);
                      setEditando(t);
                      setIdSeleccionado(t.id);
                    }}
                />
            )}

            <CredencialElencoVIP
                trabajador={trabajadorEnCartelera}
                alEditar={(t) => {
                  setAviso(null);
                  setEditando(t);
                }}
            />
          </section>

          <section>
            <FormularioTrabajador
                key={editando?.id ?? "nuevo"}
                sistemas={sistemas}
                trabajador={editando}
                alGuardar={guardado}
                alCancelar={() => setEditando(null)}
            />
          </section>
        </div>
      </>
  );
}