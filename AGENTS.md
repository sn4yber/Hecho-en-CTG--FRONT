# yosoyctg

- Project purpose, setup, and commands: [README.md](README.md).
- Before changing connected app features, use the impact guide in [map/AGENTS.md](map/AGENTS.md).
- Browser entry: [index.html](index.html) → [src/main.tsx](src/main.tsx) → [src/App.tsx](src/App.tsx).
- Product types and demo content live in [src/types/marketplace.ts](src/types/marketplace.ts) and [src/data/seedExperiences.ts](src/data/seedExperiences.ts).
- Zone services and their price/report rules live in [src/data/seedServices.ts](src/data/seedServices.ts) and [src/services/priceRules.ts](src/services/priceRules.ts).
- UI components live in [src/components/](src/components/); browser state and persistence live in [src/hooks/useMarketplaceStore.ts](src/hooks/useMarketplaceStore.ts).
- Run `npm run typecheck` and `npm run build` after code changes.
