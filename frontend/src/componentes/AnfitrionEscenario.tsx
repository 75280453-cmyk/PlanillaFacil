import React, { useEffect, useState } from 'react';
import './AnfitrionEscenario.css';

export type EstadoAnfitrion = 'entrando' | 'saludando' | 'servicio' | 'celebrando' | 'reaccion';
export type PersonajeId = 'chica' | 'chico';
export type ModoTema = 'high-stakes' | 'gran-cabaret' | 'gala-royale';

const SECUENCIAS: Record<PersonajeId, Record<EstadoAnfitrion, string[]>> = {
    chico: {
        entrando: [
            '/anfitriones/chico-walk-1.png',
            '/anfitriones/chico-walk-2.png',
        ],
        saludando: [
            '/anfitriones/chico-greet-1.png',
            '/anfitriones/chico-greet-2.png',
            '/anfitriones/chico-greet-1.png',
        ],
        servicio: ['/anfitriones/chico-idle.png'],
        reaccion: ['/anfitriones/chico-react.png'],
        celebrando: ['/anfitriones/chico-celebrate.png'],
    },
    chica: {
        entrando: [
            '/anfitriones/chica-walk-1.png',
            '/anfitriones/chica-walk-2.png',
            '/anfitriones/chica-walk-3.png',
        ],
        saludando: ['/anfitriones/chica-greet.png'],
        servicio: [
            '/anfitriones/chica-idle-1.png',
            '/anfitriones/chica-idle-2.png',
        ],
        reaccion: ['/anfitriones/chica-react.png'],
        celebrando: ['/anfitriones/chica-celebrate.png'],
    },
};

const NOMBRES: Record<PersonajeId, string> = {
    chico: '♠ Crupier High Stakes',
    chica: '♦ Anfitriona Gran Cabaret',
};

const ALTURA_BASE: Record<PersonajeId, string> = {
    chico: '448px',
    chica: '440px',
};

const DIALOGOS_SOLO: Record<PersonajeId, Record<EstadoAnfitrion, string[]>> = {
    chico: {
        entrando: [],
        saludando: ['Bienvenido a la mesa VIP. Cada cifra cuenta esta noche.'],
        servicio: [
            'Revisa los aportes de ONP y AFP antes de cerrar la jugada.',
            'Las cuentas claras mantienen el salón en orden.',
            'Si necesitas ajustar tasas o topes, revisa Parámetros.',
            'Todo listo para procesar la planilla mensual.',
        ],
        reaccion: [
            '¿Revisamos los números de nuevo? Estoy atento.',
            'Un movimiento preciso vale más que mil apuestas.',
        ],
        celebrando: ['¡Jugada maestra! Planilla registrada con éxito.'],
    },
    chica: {
        entrando: [],
        saludando: ['¡Buenas noches! El elenco está listo para brillar.'],
        servicio: [
            'Recuerda registrar al personal activo antes de calcular el mes.',
            'Un buen espectáculo empieza con una planilla impecable.',
            '¿Necesitas emitir boletas VIP? Todo está preparado.',
            'Aquí estoy por si necesitas revisar algún detalle del elenco.',
        ],
        reaccion: [
            '¡Oh! Me has pillado repasando la lista del elenco.',
            '¿Todo en orden entre bambalinas?',
        ],
        celebrando: ['¡Bravo! Todo quedó cuadrado a la perfección.'],
    },
};

// Guiones cruzados para el modo Gala Royale (pregunta y respuesta)
const CONVERSACIONES_DUO: Array<{
    primero: PersonajeId;
    linea1: string;
    linea2: string;
}> = [
    {
        primero: 'chica',
        linea1: 'El elenco está completo y listo para salir a escena.',
        linea2: 'Y los aportes de ley ya están sobre la mesa, sin margen de error.',
    },
    {
        primero: 'chico',
        linea1: 'Noche de gala, apuestas altas y balances impecables.',
        linea2: 'Solo asegúrate de que nadie olvide registrar sus asistencias.',
    },
    {
        primero: 'chica',
        linea1: '¿Crees que hoy cerremos la planilla en tiempo récord?',
        linea2: 'Con esta precisión, la casa siempre gana.',
    },
    {
        primero: 'chico',
        linea1: 'Cada boleta emitida es un movimiento maestro.',
        linea2: '¡Y el público siempre aplaude cuando las cuentas cuadran!',
    },
];

const REACCION_DUO: Record<PersonajeId, string[]> = {
    chica: [
        '¡Shh! No distraigas al crupier mientras cuadra los números.',
        '¿Qué te parece nuestra noche de gala? Todo brilla hoy.',
    ],
    chico: [
        'Todo bajo control por aquí; revisa también el lado del escenario.',
        'En Gala Royale trabajamos a dos manos para que nada falle.',
    ],
};

function detectarModoActual(): ModoTema {
    const raw = (
        document.body.getAttribute('data-escenario') ||
        document.documentElement.getAttribute('data-escenario') ||
        ''
    ).toLowerCase();

    if (raw.includes('gala') || raw.includes('royale') || raw.includes('duo')) {
        return 'gala-royale';
    }
    if (raw.includes('poker') || raw.includes('high') || raw.includes('stakes')) {
        return 'high-stakes';
    }
    return 'gran-cabaret';
}

interface ActorProps {
    personaje: PersonajeId;
    estado: EstadoAnfitrion;
    mensaje: string | null;
    onClick: () => void;
}

const ActorAnfitrion: React.FC<ActorProps> = ({ personaje, estado, mensaje, onClick }) => {
    const [frameIndex, setFrameIndex] = useState(0);
    const frames = SECUENCIAS[personaje][estado];
    const esChica = personaje === 'chica';

    useEffect(() => {
        Object.values(SECUENCIAS[personaje])
            .flat()
            .forEach((src) => {
                const img = new Image();
                img.src = src;
            });
    }, [personaje]);

    useEffect(() => {
        setFrameIndex(0);
    }, [estado]);

    useEffect(() => {
        if (frames.length <= 1) return;

        const intervalos: Record<EstadoAnfitrion, number> = {
            entrando: 210,
            saludando: 380,
            servicio: 6500,
            reaccion: 500,
            celebrando: 400,
        };

        const timer = setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % frames.length);
        }, intervalos[estado]);

        return () => clearInterval(timer);
    }, [estado, frames]);

    const spriteActual = frames[frameIndex % frames.length];
    const claseLado = esChica ? 'lado-izquierda' : 'lado-derecha';
    const claseAnimacion =
        estado === 'entrando'
            ? esChica
                ? 'anim-entrar-izquierda'
                : 'anim-entrar-derecha'
            : 'anim-respirar';

    return (
        <div
            onClick={onClick}
            className={`anfitrion-contenedor ${claseLado} ${claseAnimacion}`}
            style={{ '--altura-anfitrion': ALTURA_BASE[personaje] } as React.CSSProperties}
            role="button"
            tabIndex={0}
            aria-label={NOMBRES[personaje]}
        >
            {mensaje && (
                <div className="anfitrion-globo">
                    <span className="anfitrion-globo-titulo">{NOMBRES[personaje]}</span>
                    {mensaje}
                </div>
            )}

            <img
                src={spriteActual}
                alt={NOMBRES[personaje]}
                className="anfitrion-sprite"
                draggable={false}
            />
        </div>
    );
};

export const AnfitrionEscenario: React.FC = () => {
    const [modo, setModo] = useState<ModoTema>(() => detectarModoActual());

    const [estadoChica, setEstadoChica] = useState<EstadoAnfitrion>('entrando');
    const [estadoChico, setEstadoChico] = useState<EstadoAnfitrion>('entrando');

    const [mensajeChica, setMensajeChica] = useState<string | null>(null);
    const [mensajeChico, setMensajeChico] = useState<string | null>(null);

    const [indiceCharla, setIndiceCharla] = useState(0);

    const esDuo = modo === 'gala-royale';
    const mostrarChica = modo === 'gran-cabaret' || esDuo;
    const mostrarChico = modo === 'high-stakes' || esDuo;

    // Escucha cambios en el selector de escenario
    useEffect(() => {
        const actualizarModo = () => {
            const nuevoModo = detectarModoActual();
            setModo((prev) => {
                if (prev !== nuevoModo) {
                    setEstadoChica('entrando');
                    setEstadoChico('entrando');
                    setMensajeChica(null);
                    setMensajeChico(null);
                }
                return nuevoModo;
            });
        };

        const observer = new MutationObserver(actualizarModo);
        observer.observe(document.body, { attributes: true });
        observer.observe(document.documentElement, { attributes: true });

        return () => observer.disconnect();
    }, []);

    // Coreografía de entrada y saludo (individual o cruzado en dúo)
    useEffect(() => {
        const timers: number[] = [];

        if (esDuo) {
            timers.push(
                window.setTimeout(() => {
                    setEstadoChica('saludando');
                    setEstadoChico('saludando');
                    setMensajeChica('¡Bienvenidos a la Gala Royale! El escenario es suyo.');

                    timers.push(
                        window.setTimeout(() => {
                            setMensajeChico('Y la mesa VIP está abierta. Hagamos historia esta noche.');
                        }, 1600)
                    );

                    timers.push(
                        window.setTimeout(() => {
                            setEstadoChica('servicio');
                            setEstadoChico('servicio');
                            setMensajeChica(null);
                            setMensajeChico(null);
                        }, 5200)
                    );
                }, 1800)
            );
        } else if (modo === 'gran-cabaret') {
            timers.push(
                window.setTimeout(() => {
                    setEstadoChica('saludando');
                    setMensajeChica(DIALOGOS_SOLO.chica.saludando[0]);

                    timers.push(
                        window.setTimeout(() => {
                            setEstadoChica('servicio');
                            setMensajeChica(null);
                        }, 3400)
                    );
                }, 1800)
            );
        } else {
            timers.push(
                window.setTimeout(() => {
                    setEstadoChico('saludando');
                    setMensajeChico(DIALOGOS_SOLO.chico.saludando[0]);

                    timers.push(
                        window.setTimeout(() => {
                            setEstadoChico('servicio');
                            setMensajeChico(null);
                        }, 3400)
                    );
                }, 1800)
            );
        }

        return () => timers.forEach((t) => clearTimeout(t));
    }, [modo, esDuo]);

    // Diálogos periódicos en espera (individuales o conversaciones cruzadas en dúo)
    useEffect(() => {
        const enServicio =
            (modo === 'gran-cabaret' && estadoChica === 'servicio') ||
            (modo === 'high-stakes' && estadoChico === 'servicio') ||
            (esDuo && estadoChica === 'servicio' && estadoChico === 'servicio');

        if (!enServicio) return;

        const intervalo = window.setInterval(() => {
            if (esDuo) {
                const guion = CONVERSACIONES_DUO[indiceCharla % CONVERSACIONES_DUO.length];
                setIndiceCharla((prev) => prev + 1);

                if (guion.primero === 'chica') {
                    setMensajeChica(guion.linea1);
                    window.setTimeout(() => setMensajeChico(guion.linea2), 2800);
                } else {
                    setMensajeChico(guion.linea1);
                    window.setTimeout(() => setMensajeChica(guion.linea2), 2800);
                }

                window.setTimeout(() => {
                    setMensajeChica(null);
                    setMensajeChico(null);
                }, 7600);
            } else if (modo === 'gran-cabaret') {
                const lista = DIALOGOS_SOLO.chica.servicio;
                setMensajeChica(lista[indiceCharla % lista.length]);
                setIndiceCharla((prev) => prev + 1);
                window.setTimeout(() => setMensajeChica(null), 5000);
            } else {
                const lista = DIALOGOS_SOLO.chico.servicio;
                setMensajeChico(lista[indiceCharla % lista.length]);
                setIndiceCharla((prev) => prev + 1);
                window.setTimeout(() => setMensajeChico(null), 5000);
            }
        }, 18000);

        return () => clearInterval(intervalo);
    }, [modo, esDuo, estadoChica, estadoChico, indiceCharla]);

    // Eventos externos desde PantallaTrabajadores, PantallaPlanilla y PantallaParametros
    useEffect(() => {
        const manejarAccion = (e: Event) => {
            const custom = e as CustomEvent<{
                estado?: EstadoAnfitrion;
                mensaje?: string;
                duracion?: number;
            }>;
            const accion = custom.detail?.estado || 'celebrando';
            const duracion = custom.detail?.duracion || 3800;
            const textoCustom = custom.detail?.mensaje;

            if (esDuo) {
                setEstadoChica(accion);
                setEstadoChico(accion);
                setMensajeChica(textoCustom || '¡Bravo! Todo el salón celebra este avance.');
                window.setTimeout(() => {
                    setMensajeChico('Cifras confirmadas y registradas en la Gala Royale.');
                }, 1100);

                window.setTimeout(() => {
                    setEstadoChica('servicio');
                    setEstadoChico('servicio');
                    setMensajeChica(null);
                    setMensajeChico(null);
                }, duracion + 900);
            } else if (modo === 'gran-cabaret') {
                setEstadoChica(accion);
                setMensajeChica(
                    textoCustom || DIALOGOS_SOLO.chica[accion][0] || '¡Excelente trabajo!'
                );
                window.setTimeout(() => {
                    setEstadoChica('servicio');
                    setMensajeChica(null);
                }, duracion);
            } else {
                setEstadoChico(accion);
                setMensajeChico(
                    textoCustom || DIALOGOS_SOLO.chico[accion][0] || '¡Jugada confirmada!'
                );
                window.setTimeout(() => {
                    setEstadoChico('servicio');
                    setMensajeChico(null);
                }, duracion);
            }
        };

        window.addEventListener('planillafacil:anfitrion', manejarAccion);
        return () => window.removeEventListener('planillafacil:anfitrion', manejarAccion);
    }, [modo, esDuo]);

    const clickChica = () => {
        const pool = esDuo ? REACCION_DUO.chica : DIALOGOS_SOLO.chica.reaccion;
        setEstadoChica('reaccion');
        setMensajeChica(pool[Math.floor(Math.random() * pool.length)]);
        window.setTimeout(() => {
            setEstadoChica('servicio');
            setMensajeChica(null);
        }, 3200);
    };

    const clickChico = () => {
        const pool = esDuo ? REACCION_DUO.chico : DIALOGOS_SOLO.chico.reaccion;
        setEstadoChico('reaccion');
        setMensajeChico(pool[Math.floor(Math.random() * pool.length)]);
        window.setTimeout(() => {
            setEstadoChico('servicio');
            setMensajeChico(null);
        }, 3200);
    };

    return (
        <>
            {mostrarChica && (
                <ActorAnfitrion
                    personaje="chica"
                    estado={estadoChica}
                    mensaje={mensajeChica}
                    onClick={clickChica}
                />
            )}

            {mostrarChico && (
                <ActorAnfitrion
                    personaje="chico"
                    estado={estadoChico}
                    mensaje={mensajeChico}
                    onClick={clickChico}
                />
            )}
        </>
    );
};