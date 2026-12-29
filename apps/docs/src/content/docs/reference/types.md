---
title: Types & Enums
description: Shared TypeScript types and enums exported by @fsm/engine.
---

Defined in `packages/engine/utils/types.ts` (with `DFAProjectData` in `packages/engine/DFA.ts`, and `EPSILON`, `NFAProjectData`, and `NFAValidationResult` in `packages/engine/NFA.ts`). All are re-exported from `@fsm/engine`.

## `EngineTypes`

```ts
export enum EngineTypes {
    /** No restriction on language grammar. */
    FREE, // 0
    /** Deterministic Finite Automaton. */
    DFA, // 1
    /** Non-deterministic Finite Automaton. */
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

## `EPSILON`

```ts
export const EPSILON: string = "ε";
```

Canonical symbol used for empty (epsilon) transitions in `NFA`.

## `NFAProjectData`

Serialized format returned by `NFA.saveProject()` and accepted by `NFA.loadProject()`.

```ts
export type NFAProjectData = ReturnType<FSMEngine["saveProject"]> & {
    languageAlphabet?: string[];
    startState?: number | undefined;
};
```

When restoring older snapshots without `languageAlphabet`, `NFA.loadProject()` infers symbols from existing transitions while excluding `EPSILON`.

## `NFAValidationResult`

Returned by `NFA.validateString()`.

```ts
export interface NFAValidationResult {
    steps: number[][];
    acceptingPath: number[] | null;
    str: string;
    accepted: boolean;
}
```
