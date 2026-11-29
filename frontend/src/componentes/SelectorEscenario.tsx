import { useEffect, useState } from "react";

type Escenario = "cabaret" | "poker" | "gala";

const CONFIG_BOTON: Record<Escenario, { icono: string; texto: string; clase: string }> = {
    cabaret: {
        icono: "♠",
        texto: "Modo High Stakes",
        clase: "",
    },
    poker: {
        icono: "♥",
        texto: "Modo Gala Royale",
        clase: "modo-poker",
    },
    gala: {
        icono: "♦",
        texto: "Modo Gran Cabaret",
        clase: "modo-gala",
    },
};

export function SelectorEscenario() {
    const [escenario, setEscenario] = useState<Escenario>("cabaret");

    useEffect(() => {
        document.body.dataset.escenario = escenario;
    }, [escenario]);

    const alternar = () => {
        setEscenario((actual) => {
            if (actual === "cabaret") return "poker";
            if (actual === "poker") return "gala";
            return "cabaret";
        });
    };

    const info = CONFIG_BOTON[escenario];

    return (
        <button
            type="button"
            className={`boton-escenario ${info.clase}`}
            onClick={alternar}
            title="Cambiar ambiente del salón"
        >
            <span className="icono-escenario">{info.icono}</span>
            <span>{info.texto}</span>
        </button>
    );
}