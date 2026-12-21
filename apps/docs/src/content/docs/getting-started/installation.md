---
title: Installation & Setup
description: Clone the monorepo, install workspace dependencies, and run the web editor or documentation site.
---

## Prerequisites

- [Bun](https://bun.sh) >= 1.3 (used as both the runtime and workspace package manager)

## Clone and install

```bash
git clone https://github.com/karthik-saiharsh/fsm-engine.git
cd fsm-engine
bun install
```

`bun install` links all workspaces (`packages/engine`, `apps/web`, and `apps/docs`) in one step.

## Run the web editor

```bash
cd apps/web
bun run dev
```

To type-check, build, and preview the production bundle:

```bash
cd apps/web
bun run check
bun run build
bun run preview
```

## Run the documentation site

```bash
cd apps/docs
bun run dev
```

To build and preview the static docs site:

```bash
cd apps/docs
bun run build
bun run preview
```

## Linting and formatting

From the repository root:

```bash
# Check lint issues
bun run lint

# Auto-fix ESLint issues and format with Prettier
bun run lint:fix
```

Pre-commit hooks are configured with **Husky** and **lint-staged** to automatically run ESLint on `*.ts`/`*.js` files and Prettier on `*.ts`/`*.js`/`*.css`/`*.md` files before each commit.

## Using `@fsm/engine` inside the monorepo

`@fsm/engine` is marked `"private": true` in `packages/engine/package.json` and referenced by sibling workspaces with:

```json
{
    "dependencies": {
        "@fsm/engine": "workspace:*"
    }
}
```

Import from `@fsm/engine` in TypeScript/Bun code:

```ts
import { FSMEngine, DFA, EngineTypes } from "@fsm/engine";
```
