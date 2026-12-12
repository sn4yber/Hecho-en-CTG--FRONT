<p align="center">
  <img src="./logo.png" alt="Logo de yosoyctg" width="360" />
</p>


<p align="center">
  Turismo real en los barrios. Experiencias locales con identidad, confianza y precio justo en Cartagena de Indias.
</p>

**yosoyctg** es un prototipo de marketplace turístico que conecta a viajeros con anfitriones y prestadores locales. Permite descubrir experiencias, consultar sus detalles, simular reservas y explorar un modelo de formalización basado en tres capas: **Formal, Visible y Justo**.


## Funcionalidades

- Explorar experiencias destacadas en un carrusel interactivo y consultar el catálogo completo.
- Buscar y filtrar por zona, categoría, fecha, número de viajeros, precio y calificación.
- Ver información de cada experiencia, guardar favoritos y simular una reserva.
- Consultar reservas y añadir reseñas desde la interfaz.
- Registrar un anfitrión y publicar una experiencia o sumarse a un servicio de su zona.
- Comparar prestadores de un mismo servicio con el rango de precio de la zona; reservar con anticipo simulado y recibir un código con QR.
- Reportar a un prestador, calificar con código y revisar reportes, pausas y apelaciones.
- Paneles de prestador, enlace local y administración.
- Conocer el modelo local **Formal, Visible y Justo**, incluido el desglose ilustrativo del precio.
- Usar la navegación adaptable a pantallas pequeñas y respetuosa con la preferencia de movimiento reducido.

## Servicios, códigos y confianza

Los datos de la sección 3 del documento de fronting (32 prestadores, 11 servicios) están en `src/data/seedServices.ts`, y las reglas de cálculo en `src/services/priceRules.ts`:

- Reserva: siempre el 10 % del precio, sin tope ni mínimo.
- Rango: mínimo y máximo de al menos tres precios válidos de la zona.
- En revisión: precio mayor a 1,4 veces la mediana; sale del rango hasta que administración lo acepte.
- Pausa: dos reportes con código de personas distintas, confirmados por administración.
- Actividad: cada 90 días el prestador confirma que sigue activo.

Enlaces de entrada: `?invitacion=<zona>` (invitación de un enlace local) y `?prestador=<código>` (QR del cartel). Los accesos de prueba aparecen en la ventana de inicio de sesión.

Pendiente de definir por el equipo: si el anticipo se descuenta del precio, cuánto suma cada servicio al fondo (provisional: $1.000), los cuatro pasos del fondo, el contenido de los módulos, cómo se sube de nivel y la segunda instancia de apelación. Los pagos son simulados y la identidad no se verifica.

## Tecnologías

- React 18 y TypeScript.
- Vite 6 para desarrollo y compilación.
- Tailwind CSS 4 y estilos propios.
- `localStorage` para conservar los datos de demostración en el navegador.
- Google Fonts para la tipografía y Unsplash para algunas fotografías.

## Arquitectura

La aplicación es una SPA de React. `App.tsx` compone las secciones y coordina los diálogos; el hook `useMarketplaceStore` mantiene experiencias, anfitriones, reservas y favoritos en el navegador.

```text
src/main.tsx
└── src/App.tsx
    ├── Navegación y portada
    ├── Experiencias destacadas y catálogo con filtros
    ├── Secciones de confianza y formalización
    └── Diálogos de detalle, reserva, reseña y registro de anfitriones

useMarketplaceStore
└── Experiencias, anfitriones, reservas y favoritos → localStorage
```

## Requisitos

- Node.js y npm instalados.
- Conexión a internet para cargar las fotografías alojadas en Unsplash y las fuentes de Google.

## Empezar

Desde la carpeta del proyecto, instala las dependencias y arranca el servidor local:

```bash
npm install
npm run dev
```

Vite mostrará en la terminal la dirección local para abrir la aplicación.

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run typecheck` | Comprueba los tipos de TypeScript. |
| `npm run build` | Genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve localmente la compilación de `dist/`. |

El proyecto no define actualmente un comando de pruebas automatizadas.

## Estructura del proyecto

```text
.
├── logo.png                     # Logo de yosoyctg
├── index.html                   # Documento HTML y metadatos de la página
├── src/
│   ├── App.tsx                  # Composición y estado principal
│   ├── components/              # Navegación, catálogo, formularios y secciones
│   ├── data/seedExperiences.ts  # Experiencias y anfitriones de demostración
│   ├── data/seedServices.ts     # Servicios y prestadores por zona
│   ├── services/priceRules.ts   # Anticipo, rango, revisión y pausas
│   ├── hooks/                   # Estado del marketplace y persistencia local
│   ├── styles/                  # Estilos de la plantilla
│   ├── types/                   # Tipos del dominio
│   └── utils/                   # Formato de datos y animaciones
├── package.json                 # Dependencias y comandos
└── vite.config.ts               # Configuración de Vite y alias `@/`
```

## Datos y alcance de la demostración

Las experiencias y los anfitriones iniciales están en `src/data/seedExperiences.ts`. Los cambios que se hacen desde la interfaz —como favoritos, reservas, reseñas y experiencias publicadas— se guardan en el `localStorage` del navegador; por eso no se comparten entre dispositivos ni usuarios.

El formulario de newsletter y los iconos sociales del footer son elementos visuales por ahora. Para convertir la demostración en un servicio real se necesitarían, entre otras cosas, una API, almacenamiento compartido, un proveedor de pagos y una integración de correo.

**Licencia declarada:** MIT · consulta el archivo [LICENSE](./LICENSE).
