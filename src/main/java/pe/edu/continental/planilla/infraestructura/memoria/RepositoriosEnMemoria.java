package pe.edu.continental.planilla.infraestructura.memoria;

import pe.edu.continental.planilla.aplicacion.puerto.AsistenciaRepositorio;
import pe.edu.continental.planilla.aplicacion.puerto.BoletaRepositorio;
import pe.edu.continental.planilla.aplicacion.puerto.ParametroRepositorio;
import pe.edu.continental.planilla.aplicacion.puerto.PeriodoRepositorio;
import pe.edu.continental.planilla.aplicacion.puerto.TasaPensionRepositorio;
import pe.edu.continental.planilla.aplicacion.puerto.TrabajadorRepositorio;
import pe.edu.continental.planilla.dominio.modelo.AsistenciaMensual;
import pe.edu.continental.planilla.dominio.modelo.BoletaPago;
import pe.edu.continental.planilla.dominio.modelo.Empresa;
import pe.edu.continental.planilla.dominio.modelo.ParametroGeneral;
import pe.edu.continental.planilla.dominio.modelo.PeriodoPlanilla;
import pe.edu.continental.planilla.dominio.modelo.SistemaPension;
import pe.edu.continental.planilla.dominio.modelo.TasaPension;
import pe.edu.continental.planilla.dominio.modelo.TipoComision;
import pe.edu.continental.planilla.dominio.modelo.Trabajador;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

public final class RepositoriosEnMemoria {

    private RepositoriosEnMemoria() {
    }

    public static class Trabajadores implements TrabajadorRepositorio {
        private final Map<Long, Trabajador> datos = new LinkedHashMap<>();
        private long secuencia = 0;

        @Override
        public Trabajador guardar(Trabajador t) {
            Long id = t.idTrabajador() != null ? t.idTrabajador() : ++secuencia;
            if (id > secuencia) {
                secuencia = id;
            }
            Trabajador guardado = new Trabajador(id, t.dni(), t.nombres(), t.apellidos(), t.cargo(),
                    t.fechaIngreso(), t.sueldoBasico(), t.sistemaPension(), t.tipoComision(), t.estado());
            datos.put(id, guardado);
            return guardado;
        }

        @Override
        public Optional<Trabajador> buscarPorId(Long id) {
            return Optional.ofNullable(datos.get(id));
        }

        @Override
        public List<Trabajador> listarActivos() {
            return datos.values().stream().filter(Trabajador::estaActivo).toList();
        }

        @Override
        public Optional<Trabajador> buscarPorDni(String dni) {
            if (dni == null) {
                return Optional.empty();
            }
            return datos.values().stream()
                    .filter(t -> dni.equals(t.dni()))
                    .findFirst();
        }
    }

    public static class Periodos implements PeriodoRepositorio {
        private final Map<Long, PeriodoPlanilla> datos = new LinkedHashMap<>();
        private long secuencia = 0;

        @Override
        public PeriodoPlanilla guardar(PeriodoPlanilla p) {
            Long id = p.idPeriodo() != null ? p.idPeriodo() : ++secuencia;
            if (id > secuencia) {
                secuencia = id;
            }
            PeriodoPlanilla guardado = new PeriodoPlanilla(id, p.anio(), p.mes(), p.estado());
            datos.put(id, guardado);
            return guardado;
        }

        @Override
        public Optional<PeriodoPlanilla> buscarPorId(Long id) {
            return Optional.ofNullable(datos.get(id));
        }

        @Override
        public List<PeriodoPlanilla> listarTodos() {
            return List.copyOf(datos.values());
        }
    }

    public static class Asistencias implements AsistenciaRepositorio {
        private final Map<String, AsistenciaMensual> datos = new LinkedHashMap<>();
        private long secuencia = 0;

        private static String clave(Long idTrabajador, Long idPeriodo) {
            return idTrabajador + "-" + idPeriodo;
        }

        @Override
        public AsistenciaMensual guardar(AsistenciaMensual a) {
            Long id = a.idAsistencia() != null ? a.idAsistencia() : ++secuencia;
            if (id > secuencia) {
                secuencia = id;
            }
            AsistenciaMensual guardada = new AsistenciaMensual(id, a.trabajador(), a.periodo(),
                    a.diasFalta(), a.minutosTardanza());
            datos.put(clave(a.trabajador().idTrabajador(), a.periodo().idPeriodo()), guardada);
            return guardada;
        }

        @Override
        public Optional<AsistenciaMensual> buscar(Long idTrabajador, Long idPeriodo) {
            return Optional.ofNullable(datos.get(clave(idTrabajador, idPeriodo)));
        }

        @Override
        public List<AsistenciaMensual> listarPorPeriodo(Long idPeriodo) {
            if (idPeriodo == null) {
                return List.of();
            }
            return datos.values().stream()
                    .filter(a -> a.periodo() != null && idPeriodo.equals(a.periodo().idPeriodo()))
                    .toList();
        }
    }

    public static class Tasas implements TasaPensionRepositorio {
        private final Map<Long, TasaPension> datos = new LinkedHashMap<>();
        private final Map<Long, SistemaPension> sistemas = new LinkedHashMap<>();
        private long secuenciaTasa = 0;
        private long secuenciaSistema = 0;

        /** Deja cargada una tasa para un sistema de pensión (compatibilidad con código existente). */
        public void agregar(SistemaPension sistema, TasaPension tasa) {
            SistemaPension sistemaGuardado = sistema != null ? registrarSistema(sistema) : null;
            TasaPension conSistema = new TasaPension(
                    tasa.idTasa(),
                    sistemaGuardado,
                    tasa.tipoComision(),
                    tasa.pctAporte(),
                    tasa.pctPrima(),
                    tasa.pctComision(),
                    tasa.vigenteDesde(),
                    tasa.vigenteHasta()
            );
            guardar(conSistema);
        }

        public SistemaPension registrarSistema(SistemaPension sistema) {
            if (sistema == null) {
                return null;
            }
            Long id = sistema.idSistemaPension() != null ? sistema.idSistemaPension() : ++secuenciaSistema;
            if (id > secuenciaSistema) {
                secuenciaSistema = id;
            }
            SistemaPension guardado = new SistemaPension(id, sistema.nombre(), sistema.tipo());
            sistemas.put(id, guardado);
            return guardado;
        }

        @Override
        public Optional<TasaPension> buscarVigente(SistemaPension sistema, TipoComision tipoComision,
                                                   LocalDate fecha) {
            return datos.values().stream()
                    .filter(t -> sistema == null || Objects.equals(t.sistemaPension(), sistema)
                            || (t.sistemaPension() != null
                            && sistema.idSistemaPension() != null
                            && sistema.idSistemaPension().equals(t.sistemaPension().idSistemaPension())))
                    .filter(t -> t.tipoComision() == tipoComision && t.vigenteEn(fecha))
                    .findFirst();
        }

        @Override
        public TasaPension guardar(TasaPension tasa) {
            Long id = tasa.idTasa() != null ? tasa.idTasa() : ++secuenciaTasa;
            if (id > secuenciaTasa) {
                secuenciaTasa = id;
            }
            SistemaPension sistema = tasa.sistemaPension() != null
                    ? registrarSistema(tasa.sistemaPension())
                    : null;
            TasaPension guardada = new TasaPension(
                    id,
                    sistema,
                    tasa.tipoComision(),
                    tasa.pctAporte(),
                    tasa.pctPrima(),
                    tasa.pctComision(),
                    tasa.vigenteDesde(),
                    tasa.vigenteHasta()
            );
            datos.put(id, guardada);
            return guardada;
        }

        @Override
        public Optional<TasaPension> buscarPorId(Long id) {
            return Optional.ofNullable(datos.get(id));
        }

        @Override
        public List<TasaPension> listarTodas() {
            return List.copyOf(datos.values());
        }

        @Override
        public List<SistemaPension> listarSistemasPension() {
            return List.copyOf(sistemas.values());
        }
    }

    public static class Parametros implements ParametroRepositorio {
        private final Map<Long, ParametroGeneral> datos = new LinkedHashMap<>();
        private long secuencia = 0;

        @Override
        public ParametroGeneral guardar(ParametroGeneral p) {
            Long id = p.idParametro() != null ? p.idParametro() : ++secuencia;
            if (id > secuencia) {
                secuencia = id;
            }
            ParametroGeneral guardado = new ParametroGeneral(id, p.codigo(), p.valor(),
                    p.descripcion(), p.vigenteDesde());
            datos.put(id, guardado);
            return guardado;
        }

        @Override
        public List<ParametroGeneral> listarTodos() {
            return List.copyOf(datos.values());
        }

        @Override
        public Optional<ParametroGeneral> buscarVigente(String codigo, LocalDate fecha) {
            return datos.values().stream()
                    .filter(p -> p.codigo().equals(codigo) && !p.vigenteDesde().isAfter(fecha))
                    .max(Comparator.comparing(ParametroGeneral::vigenteDesde));
        }
    }

    public static class Boletas implements BoletaRepositorio {
        private final Map<Long, BoletaPago> datos = new LinkedHashMap<>();
        private long secuencia = 0;
        private Empresa empresa;

        public void configurarEmpresa(Empresa empresa) {
            this.empresa = empresa;
        }

        @Override
        public BoletaPago guardar(BoletaPago b) {
            Long id = b.idBoleta() != null ? b.idBoleta() : ++secuencia;
            if (id > secuencia) {
                secuencia = id;
            }
            BoletaPago guardada = new BoletaPago(id, b.trabajador(), b.periodo(), b.remuneracionBruta(),
                    b.totalDescuentos(), b.netoPagar(), b.aporteEssalud(), b.fechaEmision(),
                    b.rutaPdf(), b.detalles());
            datos.put(id, guardada);
            return guardada;
        }

        @Override
        public List<BoletaPago> listarPorPeriodo(Long idPeriodo) {
            if (idPeriodo == null) {
                return List.of();
            }
            return datos.values().stream()
                    .filter(b -> b.periodo() != null && idPeriodo.equals(b.periodo().idPeriodo()))
                    .toList();
        }

        @Override
        public void eliminarPorPeriodo(Long idPeriodo) {
            if (idPeriodo == null) {
                return;
            }
            datos.values().removeIf(b -> b.periodo() != null && idPeriodo.equals(b.periodo().idPeriodo()));
        }

        @Override
        public Optional<BoletaPago> buscarPorId(Long idBoleta) {
            return Optional.ofNullable(datos.get(idBoleta));
        }

        @Override
        public Optional<Empresa> obtenerEmpresa() {
            return Optional.ofNullable(empresa);
        }
    }
}
