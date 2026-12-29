---
title: NFA API
description: Complete API reference for the NFA class in @fsm/engine, including epsilon transitions, validation, minimization, and conversion to DFA.
---

Defined in `packages/engine/NFA.ts`. Extends [`FSMEngine`](/reference/fsm-engine/) with `type = EngineTypes.NFA`, supporting non-deterministic transitions, empty (`ε`) transitions, ε-closures, string validation, polynomial-time minimization/simplification, and subset-construction conversion to a complete [`DFA`](/reference/dfa/).

## Constant

### `EPSILON`

```ts
export const EPSILON: string = "ε";
```

Canonical symbol representing an empty (epsilon) transition. Always permitted on transitions and reserved from being added to `languageAlphabet`.

## Constructor

### `new NFA(name: string)`

Creates an empty NFA with an empty `languageAlphabet` set and `startState = undefined`.

- **Throws** if `name.length < 5`.

## Properties

| Property           | Type                  | Description                            |
| ------------------ | --------------------- | -------------------------------------- |
| `languageAlphabet` | `Set<string>`         | Allowed non-`ε` input symbols.         |
| `startState`       | `number \| undefined` | ID of the current start state, if set. |

## Alphabet methods

| Method                                | Return type | Description                                                                                                              |
| ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `addAlphabets(...alphs: string[])`    | `void`      | Adds one or more symbols (variadic arguments) to `languageAlphabet`. Throws if `EPSILON` is passed.                      |
| `getAlphabets()`                      | `string[]`  | Returns the non-`ε` language alphabet as a string array.                                                                 |
| `removeAlphabets(...alphs: string[])` | `void`      | Removes each symbol from `languageAlphabet` and deletes all transitions consuming it. Throws if a symbol does not exist. |

## Overridden state & lifecycle methods

| Method                              | Behavior in `NFA`                                                                                                                                              |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setStart(id: number)`              | Calls `super.setStart(id)` and updates `this.startState = id`.                                                                                                 |
| `setIntermediate(id: number)`       | Calls `super.setIntermediate(id)`; if `id === this.startState`, sets `this.startState = undefined`.                                                            |
| `deleteState(id: number)`           | Calls `super.deleteState(id)`; if `id === this.startState`, sets `this.startState = undefined`.                                                                |
| `saveProject()`                     | Extends `super.saveProject()` with `languageAlphabet: string[]` and `startState: number \| undefined`.                                                         |
| `loadProject(data: NFAProjectData)` | Restores base fields plus `languageAlphabet` and `startState`. Older snapshots missing them are repaired from transitions (excluding `ε`) and `isStart` flags. |
| `newProject()`                      | Clears base state, `languageAlphabet`, and sets `startState = undefined`.                                                                                      |

## Transition methods

| Method                              | Return type | Description                                                                                                                                                      |
| ----------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addTransition(from, to, on)`       | `number`    | Adds a transition on a symbol in `languageAlphabet` or `EPSILON`. Allows multiple outgoing edges on the same symbol; throws on exact duplicate `(from, to, on)`. |
| `addEpsilonTransition(from, to)`    | `number`    | Convenience wrapper calling `addTransition(from, to, EPSILON)`.                                                                                                  |
| `removeTransition(from, to, on)`    | `void`      | Finds and deletes the transition matching `(from, to, on)`. Throws if states or matching transition do not exist.                                                |
| `removeEpsilonTransition(from, to)` | `void`      | Convenience wrapper calling `removeTransition(from, to, EPSILON)`.                                                                                               |
| `getEpsilonTransitions()`           | `number[]`  | Returns reference IDs of all `ε`-transitions.                                                                                                                    |
| `editLabel(id, newLabel)`           | `void`      | Changes the label of transition `id` to a symbol in `languageAlphabet` or `EPSILON`. Throws if `(from, to, newLabel)` already exists.                            |

## NFA operations

### `getEpsilonClosure(states: number | Iterable<number>): Set<number>`

Computes all state IDs reachable from a single state ID or iterable of state IDs using zero or more `ε`-transitions (safe against `ε`-cycles). Throws if any provided state ID does not exist.

### `move(states: Iterable<number>, symbol: string): Set<number>`

Returns the set of state IDs reachable from `states` by consuming `symbol` once (without following subsequent `ε`-transitions). Throws if a state does not exist or `symbol` is neither `EPSILON` nor in `languageAlphabet`.

### `validateString(str: string): NFAValidationResult`

Evaluates whether `str` is accepted by the NFA using subset simulation over `ε`-closures.

```ts
export interface NFAValidationResult {
    steps: number[][];
    acceptingPath: number[] | null;
    str: string;
    accepted: boolean;
}
```

- Requires a valid start state (`verifyStartState()`).
- Throws if any character of `str` is not in `languageAlphabet`.
- `steps` contains the sorted active state-ID array at each step (`steps[0]` is the `ε`-closure of `startState`, length is `str.length + 1`).
- When `accepted` is `true`, `acceptingPath` contains one concrete sequence of state IDs (including `ε`-moves) reconstructed safely via BFS over `(stateId, inputIndex)` configurations (handles `ε`-cycles without infinite loops). Otherwise `null`.

### `toDFA(): DFA`

Converts this NFA into an equivalent, **complete** [`DFA`](/reference/dfa/) using subset (powerset) construction over `ε`-closures.

- Requires a valid start state.
- Empty target sets become a dead/trap state so the returned `DFA` passes `validateString()` and `minimize()` immediately.
- Resulting DFA states are named `q0`, `q1`, ... with `q0` as the start state.

### `minimize(inPlace?: boolean): NFA`

Simplifies this NFA into a smaller language-equivalent NFA using:

1. `ε`-transition elimination via `ε`-closures.
2. Removal of unreachable states and dead states (states that cannot reach any accepting state; the start state is kept even for empty-language NFAs).
3. Forward bisimulation partition refinement.

:::note
Exact global NFA minimization is PSPACE-complete. Forward bisimulation with `ε`-elimination and trimming runs in polynomial time, guarantees exact language equivalence, and avoids exponential blowup on NFAs like "k-th symbol from the end is `a`".
:::

- Resulting states receive fresh IDs named `q0`, `q1`, ... with `q0` as the start state.
- When `inPlace` is `false` (default), leaves this NFA untouched and returns a new `NFA`.
- When `inPlace` is `true`, replaces this NFA in place (reusing its `nodes` and `transitions` `Map` references) and returns `this`.
