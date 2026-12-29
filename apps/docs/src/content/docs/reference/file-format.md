---
title: File Formats
description: Schema of .fsm JSON project files and CSV transition table exports.
---

## `.fsm` Project File (JSON)

When you save a project from the web editor (**Save → Download**), it exports a UTF-8 JSON file with the `.fsm` extension combining `frontend` visual/UI state and `backend` engine serialization.

```ts
export type ProjectData = {
    frontend: {
        project_details: {
            name: string;
            author: string;
            created: string;
            type: EngineTypes; // 0 = FREE, 1 = DFA, 2 = NFA
        };
        theme: "dark" | "light";
        nodes_properties: Array<
            [
                number, // state id
                {
                    x: number;
                    y: number;
                    color?: string;
                    stroke?: string;
                    radius?: number;
                },
            ]
        >;
        transition_properties: Array<
            [
                number, // transition id
                {
                    curvature: number;
                    strokeWidth: number;
                    stroke: string;
                },
            ]
        >;
    };
    backend: {
        type: EngineTypes;
        name: string;
        freeIds: number[];
        freeTrIds: number[];
        nodes: Array<{
            key: number;
            state: {
                id: number;
                value: string;
                isStart: boolean;
                isEnd: boolean;
                transitions: {
                    incoming: number[];
                    outgoing: number[];
                    self: number[];
                };
            };
        }>;
        transitions: Array<{
            key: number;
            transition: {
                id: number;
                from: number;
                to: number;
                on: string;
            };
        }>;
        // Present when saved from a DFA or NFA instance:
        languageAlphabet?: string[];
        startState?: number | undefined;
    };
};
```

When importing a `.fsm` file, the web editor calls `engine.loadProject(data.backend)`, restores metadata, theme, and visual properties, and prunes any orphaned entries from `node_properties` and `transition_properties`.

## Transition Table CSV

`FSMEngine.getTransitionTableCSV()` (and **Transition Table → Export Data as CSV** in the web editor) outputs comma-separated text:

```csv
State \ Alphabets,0,1,
q0(S),q0(S),q1(E),
q1(E),q1(E),q0(S),
```

- Start states are suffixed with `(S)`.
- End states are suffixed with `(E)` (in the CSV export, `(S)` takes precedence in `getCsvStateLabel`; in the web UI table, a state that is both start and end is displayed as `(S)(E)`).
- Multi-target cells (such as non-deterministic NFA transitions) are quoted as a single CSV cell (e.g. `"q0(S),q1"`) so column alignment is preserved.
- Missing transitions are emitted as a single space `" "`.
- Lines end with a trailing comma and space `, `.
