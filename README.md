<div align="center">

# ✦ FSM Engine

**A visual, interactive toolkit for building and simulating Finite State Machines.**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![Built with Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Bun](https://img.shields.io/badge/Bun-Runtime-f9f1e1?logo=bun&logoColor=000)](https://bun.sh)

[**Try it Live →**](https://fsm-engine-v3.vercel.app) · [**Documentation →**](https://fsm-engine-docs.vercel.app/)

<br/>

<img width="100%" alt="FSM Engine – Interactive Canvas Editor" src="https://github.com/user-attachments/assets/4e85ac97-f47b-46ad-88b5-0760492dc26b" />

</div>

## What's Inside

FSM Engine is a Bun workspace monorepo combining a headless TypeScript engine (`@fsm/engine`), a Svelte 5 + Konva visual editor (`apps/web`), and an Astro Starlight docs site (`apps/docs`).

- **Machine modes**: Free Style, DFA, and NFA (with default `ε` transitions)
- **Canvas editor**: Pan, zoom, drag, self-loops, custom state styling, and Dagre auto layout
- **Analysis & conversions**: String validation with accepting paths, DFA minimization, NFA simplification, NFA → DFA conversion, and DFA ↔ regular expression conversion
- **Import / Export**: `.fsm` (JSON) projects, PNG snapshots (`1x`/`2x`/`3x`), and CSV transition tables

## Quick Start

Requires [Bun](https://bun.sh) >= 1.3.

```bash
git clone https://github.com/karthik-saiharsh/fsm-engine.git
cd fsm-engine
bun install

# Run the web editor
cd apps/web && bun run dev

# Run the documentation site
cd apps/docs && bun run dev
```

## Documentation

Visit the [**FSM Engine Docs**](https://fsm-engine-docs.vercel.app/) for full guides, architecture notes, `@fsm/engine` API references (`FSMEngine`, `DFA`, `NFA`), file formats, and contributing guidelines. The docs source lives in [`apps/docs`](./apps/docs).

## License

Licensed under the [GNU General Public License v3.0](./LICENSE).

<div align="center">

[Report Bug](https://github.com/karthik-saiharsh/fsm-engine/issues) · [Request Feature](https://github.com/karthik-saiharsh/fsm-engine/issues) · [Live Demo](https://fsm-engine-v3.vercel.app) · [Docs](https://fsm-engine-docs.vercel.app/)

</div>
