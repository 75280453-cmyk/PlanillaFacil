# PlanillaFácil

Sistema web de planilla mensual para microempresas peruanas (1 a 10 trabajadores).

## Equipo

| Integrante | Rol |
|---|---|
| Joe | Jefe de Proyecto, estructura y reglas de negocio |
| Marina | Análisis y documentación |
| Miguel | Persistencia, boletas y pruebas |
| Gabriel | Frontend y API REST |

## Arquitectura

Arquitectura por capas: `dominio` → `aplicacion` → `infraestructura`.

```text
src/main/java/pe/edu/continental/planillafacil/
├── dominio/
│   ├── modelo/        entidades y enums
│   ├── excepcion/     excepciones propias
│   └── CalculadoraPlanilla.java
├── aplicacion/        puertos y ServicioPlanilla
└── infraestructura/   persistencia (JPA/Hibernate), PDF y API REST (web)

## Requisitos

* **Java JDK 26** y **Maven** (recomendado usar IntelliJ IDEA)
* **Docker** (para el contenedor de PostgreSQL)
* **Node.js 20 LTS** o superior y **npm**

## Cómo ejecutar el sistema

### 1. Base de datos (PostgreSQL)
Abre Docker Desktop y ejecuta el siguiente comando desde la terminal en la raíz del proyecto:

```bash
docker compose up -d
```

### 2. Servidor Backend (API REST)
1. Abre la carpeta raíz `PlanillaFacil` en IntelliJ IDEA y espera a que Maven descargue las dependencias.
2. Ubica y ejecuta la clase `ServidorPlanilla.java` (dentro del paquete `web`).
3. Comprueba que el servidor esté activo ingresando en tu navegador a:  
   `http://localhost:8080/api/salud`

### 3. Frontend (React + Vite)
Abre una terminal dentro de la carpeta `frontend` y ejecuta:

```bash
npm install
npm run dev
```

Luego abre en tu navegador la URL que indique Vite (por defecto `http://localhost:5173`).

## Pruebas

Para ejecutar las pruebas unitarias y de servicio:

```bash
mvn test
```