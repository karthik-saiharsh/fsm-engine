---
title: Overview
description: Architecture, packages, and current feature status of FSM Engine.
---

**FSM Engine** is an open-source, GPL v3-licensed toolkit for creating, editing, visualizing, and analyzing Finite State Machines. It is organized as a **Bun workspace monorepo** separating the computational core from the visual editor and documentation.

## Architecture

| Workspace         | Package       | Purpose                                                                                                                  |
| ----------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `packages/engine` | `@fsm/engine` | Headless TypeScript library implementing `FSMEngine`, `DFA`, `NFA`, and shared types. Zero DOM dependencies.             |
| `apps/web`        | `web`         | Interactive visual editor built with Svelte 5 (Runes), Konva (`svelte-konva`), Tailwind CSS 4, shadcn-svelte, and Dagre. |
| `apps/docs`       | `docs`        | This documentation site, built with Astro and Starlight.                                                                 |

### How the web app connects to the engine

Rather than duplicating state between the UI and the engine, the Svelte 5 store (`apps/web/src/lib/brain/store.svelte.ts`) creates reactive `SvelteMap` instances for `nodes` and `transitions` and passes them by reference into the engine via `setNodes()` and `setTransitions()`. Mutations performed by `@fsm/engine` immediately trigger fine-grained UI updates on the Konva canvas and in popups like the Transition Table.

Visual-only data (coordinates, radii, colors, stroke widths) lives in separate `node_properties` and `transition_properties` maps in the web app, keeping `@fsm/engine` completely decoupled from rendering.

## What is currently implemented

### Machine types

- **Free Style (`EngineTypes.FREE`)** — Available in both `@fsm/engine` (`FSMEngine`) and the web editor. No restrictions on transition labels or determinism.
- **DFA (`EngineTypes.DFA`)** — Available in both `@fsm/engine` (`DFA`) and the web editor. Enforces language alphabets and determinism, and supports string validation, minimization, and regex conversion in both directions.
- **NFA (`EngineTypes.NFA`)** — Available in both `@fsm/engine` (`NFA`) and the web editor. Supports non-deterministic transitions, default epsilon (`ε`) transitions, ε-closure computation, string validation, in-place simplification/minimization, and subset-construction conversion to a `DFA`.
- **PDA, NPDA, Moore, Mealy, Turing** — Listed in the editor's Machine Picker as planned; selecting them currently shows an informational alert.

### Implemented capabilities

- Create, rename, color, and delete states (Start, Intermediate, End)
- Add, relabel, and delete directed transitions including self-loops
- Interactive canvas with **Pan** (`grab`/`grabbing` cursor + moving grid), **Zoom**, drag-to-reposition, and Dagre auto layout
- Recycled numeric IDs via min-heap (`min-heap-typed`) in `@fsm/engine`
- DFA alphabet management and deterministic transition enforcement
- NFA alphabet management (with `ε` available by default) and non-deterministic / ε-transitions
- Unified string validation window for DFAs and NFAs with color-coded Accepted/Rejected status, step-by-step configuration trace, and accepting path
- DFA minimization (unreachable state removal + partition refinement)
- NFA simplification/minimization in place (ε-elimination, unreachable/dead state removal, forward bisimulation)
- NFA to DFA subset construction (automatically switches the web editor to DFA mode)
- DFA ↔ regular expression conversion in both `@fsm/engine` and the web editor (`toRegex()` and `fromRegex()`)
- Transition table generation (including configured alphabets, `ε` column in NFA mode, and multi-target cells) and CSV export
- `.fsm` JSON project save/load (automatically instantiating the matching `FSMEngine`, `DFA`, or `NFA` class) and PNG canvas export at 1x, 2x, or 3x resolution

## Tech stack

| Layer                     | Technology                                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Runtime & package manager | [Bun](https://bun.sh)                                                                    |
| Language                  | TypeScript 5 (strict mode)                                                               |
| Frontend framework        | [Svelte 5](https://svelte.dev) (Runes mode)                                              |
| Canvas rendering          | [Konva](https://konvajs.org) + `svelte-konva`                                            |
| Styling & UI components   | [Tailwind CSS 4](https://tailwindcss.com) + shadcn-svelte (`bits-ui`) + `@lucide/svelte` |
| Graph layout              | `@dagrejs/dagre`                                                                         |
| Bundler                   | `rolldown-vite`                                                                          |
| Documentation             | [Astro](https://astro.build) + [Starlight](https://starlight.astro.build)                |
| Engine data structures    | `min-heap-typed`                                                                         |
| Code quality              | ESLint 9, Prettier 3, Husky, lint-staged                                                 |
