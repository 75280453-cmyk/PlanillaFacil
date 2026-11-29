import { useEffect, useRef } from "react";

interface ParticulaEscenario {
    x: number;
    y: number;
    vx: number;
    vy: number;
    tamano: number;
    rotacion: number;
    vRotacion: number;
    opacidad: number;
    tipo: "destello" | "ficha" | "palo";
    simbolo: string;
    color: string;
    celebracion: boolean;
}

const PALOS = ["♠", "♥", "♦", "♣"];

export function LluviaEscenario() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let ancho = (canvas.width = window.innerWidth);
        let alto = (canvas.height = window.innerHeight);

        const ajustar = () => {
            ancho = canvas.width = window.innerWidth;
            alto = canvas.height = window.innerHeight;
        };
        window.addEventListener("resize", ajustar);

        const esModoPoker = () => document.body.dataset.escenario === "poker";

        const crearParticula = (celebracion = false, yInicial?: number): ParticulaEscenario => {
            const poker = esModoPoker();
            const coloresCabaret = ["#f3d37a", "#d4af37", "#fff1c1", "#ff6b8b"];
            const coloresPoker = ["#f3d37a", "#34d399", "#d4af37", "#fbbf24"];
            const paleta = poker ? coloresPoker : coloresCabaret;

            let tipo: ParticulaEscenario["tipo"] = "destello";
            if (celebracion) {
                tipo = Math.random() > 0.45 ? "ficha" : "palo";
            } else if (poker && Math.random() > 0.6) {
                tipo = Math.random() > 0.5 ? "ficha" : "palo";
            }

            return {
                x: Math.random() * ancho,
                y: yInicial ?? Math.random() * alto,
                vx: (Math.random() - 0.5) * (celebracion ? 2.4 : 0.45),
                vy: celebracion ? 2.2 + Math.random() * 3.2 : 0.35 + Math.random() * 0.75,
                tamano: celebracion ? 9 + Math.random() * 7 : 3 + Math.random() * 4.5,
                rotacion: Math.random() * Math.PI * 2,
                vRotacion: (Math.random() - 0.5) * (celebracion ? 0.09 : 0.02),
                opacidad: celebracion ? 0.95 : 0.25 + Math.random() * 0.35,
                tipo,
                simbolo: PALOS[Math.floor(Math.random() * PALOS.length)],
                color: paleta[Math.floor(Math.random() * paleta.length)],
                celebracion,
            };
        };

        // Partículas ambientales permanentes (sutiles para no distraer)
        const particulas: ParticulaEscenario[] = Array.from({ length: 28 }, () => crearParticula(false));

        // Lanza ráfaga festiva cuando aparece un mensaje de éxito (.aviso)
        let ultimoAviso = "";
        const lanzarCelebracion = () => {
            for (let i = 0; i < 42; i++) {
                particulas.push(crearParticula(true, -20 - Math.random() * 140));
            }
        };

        const observador = new MutationObserver(() => {
            const avisoEl = document.querySelector<HTMLElement>(".aviso");
            const texto = avisoEl?.textContent?.trim() ?? "";
            if (texto && texto !== ultimoAviso) {
                ultimoAviso = texto;
                lanzarCelebracion();
            } else if (!texto) {
                ultimoAviso = "";
            }
        });

        observador.observe(document.body, { childList: true, subtree: true, characterData: true });

        let frameId = 0;
        const animar = () => {
            ctx.clearRect(0, 0, ancho, alto);

            for (let i = particulas.length - 1; i >= 0; i--) {
                const p = particulas[i];
                p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
                p.y += p.vy;
                p.rotacion += p.vRotacion;

                if (p.celebracion) {
                    p.opacidad -= 0.0045;
                    if (p.y > alto + 30 || p.opacidad <= 0) {
                        particulas.splice(i, 1);
                        continue;
                    }
                } else if (p.y > alto + 20) {
                    Object.assign(p, crearParticula(false, -15));
                }

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotacion);
                ctx.globalAlpha = Math.max(0, p.opacidad);

                if (p.tipo === "destello") {
                    ctx.fillStyle = p.color;
                    ctx.shadowBlur = 8;
                    ctx.shadowColor = p.color;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.tamano * 0.55, 0, Math.PI * 2);
                    ctx.fill();
                } else if (p.tipo === "ficha") {
                    // Ficha de casino dorada con borde punteado
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.tamano, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.strokeStyle = "#1f0910";
                    ctx.lineWidth = 1.5;
                    ctx.setLineDash([3, 3]);
                    ctx.beginPath();
                    ctx.arc(0, 0, p.tamano * 0.68, 0, Math.PI * 2);
                    ctx.stroke();
                } else {
                    // Palo de póker
                    ctx.fillStyle = p.color;
                    ctx.font = `bold ${Math.round(p.tamano * 2)}px Georgia, serif`;
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(p.simbolo, 0, 0);
                }

                ctx.restore();
            }

            frameId = requestAnimationFrame(animar);
        };

        frameId = requestAnimationFrame(animar);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener("resize", ajustar);
            observador.disconnect();
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: "fixed",
                inset: 0,
                pointerEvents: "none",
                zIndex: 2,
            }}
        />
    );
}