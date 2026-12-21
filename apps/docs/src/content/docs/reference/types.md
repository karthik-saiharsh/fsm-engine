---
title: Types & Enums
description: Shared TypeScript types and enums exported by @fsm/engine.
---

Defined in `packages/engine/utils/types.ts` (and `DFAProjectData` in `packages/engine/DFA.ts`). All are re-exported from `@fsm/engine`.

## `EngineTypes`

```ts
export enum EngineTypes {
    /** No restriction on language grammar. */
    FREE, // 0
    /** Deterministic Finite Automaton. */
    DFA, // 1
    /** Non-deterministic Finite Automaton (reserved; not yet implemented). */
    NFA, // 2
}
```

## `State`

Represents a single node in the state machine. A state is considered intermediate when both `isStart` and `isEnd` are `false`.

```ts
export interface State {
    id: number;
    value: string;
    /** There can only be one start state. */
    isStart: boolean;
    isEnd: boolean;
    transitions: {
        incoming: Set<number>;
        outgoing: Set<number>;
        self: Set<number>;
    };
}
```

## `Transition`

Represents a single directed transition between two states (or a self-loop when `from === to`).

```ts
export interface Transition {
    id: number;
    from: number;
    to: number;
    on: string;
}
```

## `TransitionTable`

Returned by `FSMEngine.makeTransitionTable()`.

```ts
export interface TransitionTable {
    table: Map<number, Map<string, number[]>>;
    alphabets: Set<string>;
}
```

- `table` maps `fromStateId -> (symbol -> targetStateIds[])`.
- `alphabets` contains every symbol present on at least one transition in the machine.

## `DFAProjectData`

Serialized format returned by `DFA.saveProject()` and accepted by `DFA.loadProject()`.

```ts
export type DFAProjectData = ReturnType<FSMEngine["saveProject"]> & {
    languageAlphabet?: string[];
    startState?: number | undefined;
};
```

`languageAlphabet` and `startState` are optional so older project snapshots created before they were persisted can still be loaded and repaired automatically.
