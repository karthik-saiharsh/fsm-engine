---
title: Contributing
description: Repository layout, development workflow, coding standards, and current roadmap.
---

Contributions to FSM Engine are welcome under the **GNU General Public License v3.0**.

## Project structure

```text
fsm-engine/
├── packages/
│   └── engine/                  # @fsm/engine — headless FSM library
│       ├── FSMEngine.ts         # Base free-form engine
│       ├── DFA.ts               # DFA subclass (validation, minimize, regex)
│       ├── NFA.ts               # NFA subclass (ε-transitions, validate, minimize, toDFA)
│       ├── index.ts             # Public barrel exports
│       └── utils/types.ts       # EngineTypes, State, Transition, TransitionTable
├── apps/
│   ├── web/                     # Svelte 5 + Konva visual editor
│   │   └── src/
│   │       ├── App.svelte       # Launch screen <-> Editor
│   │       ├── app.css          # Tailwind CSS 4 + design tokens
│   │       └── lib/
│   │           ├── brain/       # store.svelte.ts, extras.svelte.ts, types.ts, zoom.ts, download.ts
│   │           └── components/  # Editor, Dock, TopBar, popups, ui (shadcn-svelte)
│   └── docs/                    # Astro Starlight documentation site
│       ├── astro.config.mjs
│       └── src/content/docs/
├── package.json                 # Bun workspaces root
├── tsconfig.json                # Shared TypeScript configuration
├── eslint.config.mts            # ESLint 9 flat config
├── .prettierrc                  # Prettier configuration
└── .husky/pre-commit            # Pre-commit hook (lint-staged)
```

## Workflow

1. Fork the repository and create a feature branch:
    ```bash
    git checkout -b feat/your-feature
    ```
2. Make your changes and follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.
3. Run checks before opening a Pull Request:
    ```bash
    bun run lint
    cd apps/web && bun run check && bun run build
    cd apps/docs && bun run build
    ```
4. Open a Pull Request describing the change. For larger architectural changes, open an issue first to discuss the design.

## Roadmap

- [x] Interactive canvas editor with pan and zoom
- [x] Add / Remove / Connect states and transitions (including self-loops)
- [x] State types: Start, Intermediate, End
- [x] Project export / import (`.fsm` JSON format)
- [x] Export canvas as PNG (1x, 2x, 3x)
- [x] Auto layout (Dagre)
- [x] DFA and NFA string validation with path tracing and color-coded status
- [x] Transition table generation and CSV export (including multi-target NFA cells)
- [x] DFA minimization
- [x] DFA ↔ regular expression conversion in engine and web UI (`toRegex()` & `fromRegex()`)
- [x] NFA engine, web UI, in-place simplification/minimization, and NFA → DFA conversion
- [ ] Dark / Light theme toggle button in the toolbar
- [ ] Undo / Redo
- [ ] Validation hints (unreachable states, dead states)
- [ ] Keyboard shortcuts and accessibility improvements
- [ ] Collaborative editing

## License

FSM Engine is licensed under the **GNU General Public License v3.0**. See the [LICENSE](https://github.com/karthik-saiharsh/fsm-engine/blob/main/LICENSE) file in the repository root.
