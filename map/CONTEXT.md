# Mapa de arquitectura y cambios de yosoyctg

Este mapa describe la SPA actual para orientar cambios en el código. El código citado es la fuente de verdad; los cambios de producto deben actualizar primero sus tipos y módulos dueños.

## Nombres y dueños

| Concepto | Fuente de verdad | Notas |
| --- | --- | --- |
| Experiencia | [src/types/marketplace.ts:48](../src/types/marketplace.ts#L48) | Se inicializa en [src/data/seedExperiences.ts](../src/data/seedExperiences.ts). |
| Anfitrión | [src/types/marketplace.ts:18](../src/types/marketplace.ts#L18) | Relacionado con experiencias por `hostId`. |
| Reserva y reseña | [src/types/marketplace.ts:70](../src/types/marketplace.ts#L70), [src/types/marketplace.ts:33](../src/types/marketplace.ts#L33) | Sus tipos y datos se mantienen en el store del navegador. |
| Cuenta y puntos | [src/types/accounts.ts](../src/types/accounts.ts), [src/services/accountRepository.ts](../src/services/accountRepository.ts), [src/services/rewardRules.ts](../src/services/rewardRules.ts) | El repositorio demo separa perfiles, proveedor de acceso (`email` / `google`) y sesión de las vistas; reemplazarlo al conectar autenticación y API reales. |
| Filtros | [src/types/marketplace.ts](../src/types/marketplace.ts) | `App` aplica filtros y orden; `FilterBar` edita sus criterios. |
| Composición y navegación | [src/App.tsx:33](../src/App.tsx#L33) | Coordina secciones, diálogos, barra de sesión activa, notificaciones de estado y llamadas al store. |
| Estado del marketplace | [src/hooks/useMarketplaceStore.ts:43](../src/hooks/useMarketplaceStore.ts#L43) | Experiencias, anfitriones, favoritos, reservas y reseñas usan `localStorage`. |
| Servicios por zona y reglas | [src/data/seedServices.ts](../src/data/seedServices.ts), [src/services/priceRules.ts](../src/services/priceRules.ts) | Un servicio es una `Experience` con `offers` (un precio por prestador). |
| Reportes y auditoría | [src/hooks/useTrustStore.ts](../src/hooks/useTrustStore.ts) | Reportes, pausas, apelaciones, precios aceptados y registro auditable. |
| Footer activo | [src/components/Footer.tsx](../src/components/Footer.tsx) → [src/components/CartagenaTearFooter.tsx:251](../src/components/CartagenaTearFooter.tsx#L251) | `Footer` es la entrada usada por `App`; `CartagenaTearFooter` conserva la implementación visual. |

## Flujos reales

- **Explorar y filtrar:** `FilterBar` actualiza criterios; `App` calcula resultados; `CoverflowSection` y `ExperienceCard` presentan experiencias.
- **Reservar y reseñar:** `ExperienceDetailModal` crea la reserva con `useMarketplaceStore`; `BookingsDrawer` la muestra y `ReviewModal` registra la reseña.
- **Identidad, paneles y puntos:** `AccountCenterModal` (`<dialog>` nativo) abre en una ventana flotante de cristal `AuthScene` ([src/components/auth/](../src/components/auth/), estilos en [src/styles/auth.css](../src/styles/auth.css)) para inicio de sesión y registro con correo/contraseña o selector demo de Google (`signInWithGoogle`); reutiliza las ilustraciones exportadas por `CartagenaTearFooter`. El mismo modal muestra los paneles accionables de turista/prestador (ver reservas, marcar realizadas, dejar reseñas y publicar experiencias); `useAccountStore` consume `demoAccountRepository`, que guarda datos de prueba y sesión en el navegador. `DEMO_REWARD_RULES` centraliza valores provisionales.
- **Registrarse como prestador:** sin sesión, los botones abren el registro de cuenta; con sesión, `HostOnboardingModal` (con perfil ya creado salta al paso 2). `?invitacion=<zona>` indica quién presenta; el enlace local también puede hacer registro asistido.
- **Comparar y reservar un servicio:** `ExperienceDetailModal` usa `ServiceOffers` para elegir prestador; la reserva guarda anticipo y código (`BookingPass`). `ReportModal` crea reportes.
- **Paneles por rol:** `AccountCenterModal` muestra `ProviderPanel`, `LiaisonPanel` o `AdminPanel` ([src/components/panels/](../src/components/panels/)).
- **Publicar como anfitrión:** `HostOnboardingModal` entrega perfil y experiencia a `App`; `addExperienceWithHost` los persiste en el store.
- **Acceso identificado:** una reserva requiere una cuenta demo de turista y una reseña requiere una reserva completada. Al iniciar sesión, `App` muestra una barra de sesión activa sobre el catálogo y avisos de estado (`role="status"`). Los puntos demo se asignan en la finalización y reseña verificada.
- **Presentar la marca:** `Header` (avatar de cuenta sin nombre en la barra), `HeroSection`, `TrustSection` y `Footer` componen la navegación, portada, confianza y cierre visual.


## Impacto de cambios

| Si cambias… | Revisa también… |
| --- | --- |
| Campos de experiencia, anfitrión, reserva o reseña | `src/types/marketplace.ts`, `src/data/seedExperiences.ts`, `src/hooks/useMarketplaceStore.ts`, formularios y vistas que muestran ese dato. |
| Cuenta, roles, actividad de puntos o acceso | `src/types/accounts.ts`, `src/data/demoAccounts.ts`, `src/services/accountRepository.ts`, `src/services/rewardRules.ts`, `src/hooks/useAccountStore.ts`, `src/components/AccountCenterModal.tsx`, `src/components/auth/`, `src/styles/auth.css`, `src/components/Header.tsx`, `src/App.tsx`, `src/index.css`. |
| Búsqueda, zonas, fechas, categorías u orden | `src/App.tsx`, `src/components/FilterBar.tsx`, `src/data/seedExperiences.ts`, tarjetas y carrusel. |
| Reserva o reseña | `src/components/ExperienceDetailModal.tsx`, `src/components/BookingsDrawer.tsx`, `src/components/ReviewModal.tsx`, `src/hooks/useMarketplaceStore.ts`. |
| Precio, anticipo, pausas o reportes | `src/services/priceRules.ts`, `src/hooks/useTrustStore.ts`, `ServiceOffers.tsx`, `ExperienceDetailModal.tsx`, `src/components/panels/`. |
| Publicación de anfitrión | `src/components/HostOnboardingModal.tsx`, `src/App.tsx`, `src/hooks/useMarketplaceStore.ts`. |
| Marca, hero o footer | `src/components/Header.tsx`, `HeroSection.tsx`, `TrustSection.tsx`, `Footer.tsx`, `CartagenaTearFooter.tsx`, `src/styles/template.css`, `src/index.css`, `index.html` y `logo.png`. |

## Alcance y rutas pendientes

- La persistencia es local al navegador; el repositorio no configura API ni pagos en línea.
- Las cuentas, los puntos y sus reglas son datos de demostración en `localStorage`; no representan autenticación, verificación de identidad, dinero ni recompensas canjeables.
- Para integrar backend, implementar `AccountRepository` con el proveedor de autenticación y persistencia elegidos; conservar los IDs de cuenta en `Booking` para asociar reservas y reseñas.
- [src/components/Footer.tsx](../src/components/Footer.tsx) es el punto de entrada activo del footer.
- `resetDemoData` sigue definido en `src/hooks/useMarketplaceStore.ts`, pero la App actual no lo llama.
