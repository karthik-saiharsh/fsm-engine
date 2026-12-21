---
title: DFA API
description: Complete API reference for the DFA class in @fsm/engine, including validation, minimization, and regex conversion.
---

Defined in `packages/engine/DFA.ts`. Extends [`FSMEngine`](/reference/fsm-engine/) with `type = EngineTypes.DFA`, enforcing a configured language alphabet and deterministic outgoing transitions.

## Constructor

### `new DFA(name: string)`

Creates an empty DFA with an empty `languageAlphabet` set and `startState = undefined`.

- **Throws** if `name.length < 5`.

## Properties

| Property           | Type                  | Description                            |
| ------------------ | --------------------- | -------------------------------------- |
| `languageAlphabet` | `Set<string>`         | Allowed transition input symbols.      |
| `startState`       | `number \| undefined` | ID of the current start state, if set. |

## Alphabet methods

| Method                                | Return type | Description                                                                                                                                                                         |
| ------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addAlphabets(...alphs: string[])`    | `void`      | Adds one or more symbols (variadic arguments, not an array) to `languageAlphabet`.                                                                                                  |
| `getAlphabets()`                      | `string[]`  | Returns the language alphabet as a string array.                                                                                                                                    |
| `removeAlphabets(...alphs: string[])` | `void`      | Removes each symbol from `languageAlphabet` and deletes all transitions using that symbol. Throws if a symbol is not in `languageAlphabet`. Worst-case time complexity is $O(n^2)$. |

## Overridden lifecycle & state methods

| Method                              | Behavior in `DFA`                                                                                                                                                                                  |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setStart(id: number)`              | Calls `super.setStart(id)` and updates `this.startState = id`.                                                                                                                                     |
| `setIntermediate(id: number)`       | Calls `super.setIntermediate(id)`; if `id === this.startState`, sets `this.startState = undefined`.                                                                                                |
| `deleteState(id: number)`           | Calls `super.deleteState(id)`; if `id === this.startState`, sets `this.startState = undefined`.                                                                                                    |
| `addTransition(from, to, on)`       | Verifies `from` and `to` exist, `on` is in `languageAlphabet`, and `from` has no existing transition on `on`; then calls `super.addTransition`.                                                    |
| `saveProject()`                     | Extends `super.saveProject()` with `languageAlphabet: string[]` and `startState: number \| undefined`.                                                                                             |
| `loadProject(data: DFAProjectData)` | Restores base fields plus `languageAlphabet` and `startState`. If omitted in older save files, infers `languageAlphabet` from transitions and `startState` from the state with `isStart === true`. |
| `newProject()`                      | Clears base state plus `languageAlphabet` and sets `startState = undefined`.                                                                                                                       |

## Transition helpers

### `addAutoTransition(from: number, to: number)`

Assigns the next unused symbol from `languageAlphabet` for state `from` and adds the transition. Primarily intended for the web editor's Connect mode; unlike `addTransition`, it returns a result object when no symbols remain instead of throwing.

```ts
{ success: boolean; error: string | null; tr_id?: number }
```

Still throws if `from` or `to` does not exist.

### `editLabel(id: number, newLabel: string, swap?: boolean)`

Changes the label of transition `id` to `newLabel` (defaults `swap = false`).

- Verifies transition `id` exists and `newLabel` is in `languageAlphabet`.
- If another outgoing (or self-loop) transition from the same source state already uses `newLabel`:
    - When `swap` is `false`, throws an error.
    - When `swap` is `true`, swaps the labels of the two transitions.

## String validation

### `validateString(str: string)`

Validates whether `str` is accepted by the DFA.

```ts
{ path: number[]; str: string | null; accepted: boolean }
```

- Requires the DFA to be **complete** (a valid start state and **exactly one** outgoing transition per symbol in `languageAlphabet` for every state). Throws otherwise.
- Throws if any character in `str` is not in `languageAlphabet`.
- `path` contains the sequence of state IDs visited from start to end (length = `str.length + 1`).

## Minimization

### `minimize(inPlace?: boolean): DFA`

Builds the smallest equivalent complete DFA by dropping unreachable states and merging equivalent states via partition refinement.

- Requires the DFA to be complete (same validation as `validateString`).
- States in the result are given fresh IDs (`0, 1, ...`) and renamed `q0`, `q1`, ... with `q0` as the start state.
- When `inPlace` is `false` (default), leaves this DFA unchanged and returns a new `DFA`.
- When `inPlace` is `true`, replaces this DFA's contents in place (reusing its `nodes` and `transitions` `Map` references) and returns `this`.

## Regular expression conversion

### Regex syntax

Both `toRegex()` and `fromRegex()` use the following syntax (from lowest to highest precedence):

| Operator      | Meaning                                            | Example  |
| ------------- | -------------------------------------------------- | -------- |
| `+`           | Union                                              | `a+b`    |
| juxtaposition | Concatenation                                      | `ab`     |
| `*`           | Kleene star (0 or more repetitions)                | `a*`     |
| `()`          | Grouping                                           | `(a+b)*` |
| `\`           | Escape special character (`*`, `+`, `(`, `)`, `\`) | `\+`     |

### `toRegex(): string`

Converts the DFA's language into a regular expression using state elimination.

- Only requires a valid start state (the DFA does not need to be complete).
- Alphabet symbols are expected to be a single character each.
- Special characters in the syntax are escaped with `\`, so the output can be fed back into `fromRegex()`.
- **Throws** if the DFA accepts no strings at all, or if it accepts the empty string in a way that cannot be written without `ε` (since `ε` is not part of the syntax).

### `fromRegex(regex: string, inPlace?: boolean): DFA`

Parses `regex`, constructs an ε-NFA using Thompson's construction, converts it to a complete DFA via subset construction (using this DFA's `languageAlphabet`, adding a dead state if needed), and minimizes the result.

- Every literal symbol in `regex` must already exist in `this.languageAlphabet`.
- Throws descriptive errors on malformed syntax (unclosed `(`, unexpected `)`, leading `*`, trailing `\`, empty input).
- Resulting states are named `q0`, `q1`, ... with `q0` as the start state.
- When `inPlace` is `false` (default), returns a new `DFA`. When `true`, replaces this DFA in place and returns `this`.
