---
title: Using @fsm/engine
description: Programmatic guide for building, querying, validating, minimizing, and serializing state machines with @fsm/engine.
---

`@fsm/engine` is a zero-DOM TypeScript library that runs in Bun, Node.js, Deno, or the browser. It exports `FSMEngine`, `DFA`, `NFA`, `EPSILON`, and the shared types from `packages/engine/index.ts`.

## Building a free-form machine with `FSMEngine`

Project names must be **at least 5 characters long**.

```ts
import { FSMEngine } from "@fsm/engine";

const fsm = new FSMEngine("MyMachine");

// Add states (each returns a numeric ID)
const q0 = fsm.addState("q0");
const q1 = fsm.addState("q1");
const q2 = fsm.addState("q2");

// Mark start and accepting states
fsm.setStart(q0);
fsm.setEnd(q2);

// Add transitions (any string label is allowed in FREE mode)
const t0 = fsm.addTransition(q0, q1, "a");
fsm.addTransition(q1, q1, "a"); // self-loop
fsm.addTransition(q1, q2, "b");

// Query states and transitions
fsm.searchStates("q1"); // -> [1]
fsm.searchTransition(q0, q1); // -> [0]
fsm.getTransitionsOn("a"); // -> [0, 1]

// Generate transition table or CSV
const table = fsm.makeTransitionTable();
const csv = fsm.getTransitionTableCSV();

// Save and restore
const snapshot = fsm.saveProject();
const restored = new FSMEngine("Restored");
restored.loadProject(snapshot);
```

## Building and validating a `DFA`

`DFA` extends `FSMEngine` and enforces that every transition label belongs to `languageAlphabet` and that no state has duplicate outgoing transitions for the same symbol.

```ts
import { DFA } from "@fsm/engine";

// Example: binary strings containing an even number of 1s
const dfa = new DFA("EvenOnes");
dfa.addAlphabets("0", "1");

const q0 = dfa.addState("q0");
const q1 = dfa.addState("q1");

dfa.setStart(q0);
dfa.setEnd(q0); // empty string and even number of 1s are accepted

dfa.addTransition(q0, q0, "0");
dfa.addTransition(q0, q1, "1");
dfa.addTransition(q1, q1, "0");
dfa.addTransition(q1, q0, "1");

// Validate input strings
dfa.validateString("1010");
// -> { path: [0, 1, 1, 0, 0], str: "1010", accepted: true }

dfa.validateString("111");
// -> { path: [0, 1, 0, 1], str: "111", accepted: false }
```

### Relabeling transitions safely

Use `editLabel(id, newLabel, swap?)` instead of mutating transitions directly:

```ts
// Swap the label of transition t0 with whichever outgoing transition already uses "0"
dfa.editLabel(t0, "0", true);
```

When `swap` is `false` (the default), assigning a symbol that is already used by another outgoing transition from the same state throws an error.

## Minimizing a DFA

`minimize(inPlace?)` drops unreachable states and merges equivalent states. By default it returns a **new** `DFA` instance and leaves the original untouched. Pass `true` to replace the current DFA in place (keeping the same `nodes` and `transitions` `Map` references).

```ts
const minDfa = dfa.minimize(); // returns a new DFA
dfa.minimize(true); // mutates this DFA in place and returns it
```

States in the minimized DFA are assigned fresh IDs `0, 1, ...` and renamed `q0, q1, ...` with `q0` as the start state.

## Converting between DFAs and regular expressions

### DFA → Regex (`toRegex`)

```ts
const regex = dfa.toRegex();
// e.g. "(0+10*1)*"
```

`toRegex()` uses state elimination and only requires a start state (the DFA does not need to be complete).

### Regex → DFA (`fromRegex`)

Define the target alphabet on a `DFA` instance first, then call `fromRegex(regex, inPlace?)`. It parses the expression, builds an ε-NFA with Thompson's construction, converts it via subset construction, and minimizes the result.

```ts
const builder = new DFA("EndsWithAb");
builder.addAlphabets("a", "b");

const endsWithAb = builder.fromRegex("(a+b)*ab");
endsWithAb.validateString("baab"); // { path: [...], str: "baab", accepted: true }
endsWithAb.validateString("aba"); // { path: [...], str: "aba", accepted: false }
```

See the [DFA API Reference](/reference/dfa/) for the complete regex syntax and escaping rules.

## Building, simplifying, and converting an `NFA`

`NFA` extends `FSMEngine` and allows multiple outgoing transitions on the same symbol as well as epsilon (`ε`) transitions.

```ts
import { NFA, EPSILON } from "@fsm/engine";

// Example: strings ending in "ab"
const nfa = new NFA("EndsWithAB");
nfa.addAlphabets("a", "b");

const q0 = nfa.addState("q0");
const q1 = nfa.addState("q1");
const q2 = nfa.addState("q2");

nfa.setStart(q0);
nfa.setEnd(q2);

// Non-determinism: q0 on "a" goes to both q0 and q1
nfa.addTransition(q0, q0, "a");
nfa.addTransition(q0, q0, "b");
nfa.addTransition(q0, q1, "a");
nfa.addTransition(q1, q2, "b");

// Optional epsilon transition
nfa.addEpsilonTransition(q0, q1);
// or: nfa.addTransition(q0, q1, EPSILON);

// Inspect ε-closure
nfa.getEpsilonClosure(q0); // -> Set { 0, 1 }

// Validate strings (returns active state sets + concrete accepting path)
const result = nfa.validateString("baab");
// result.accepted -> true
// result.steps -> [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1, 2]]
// result.acceptingPath -> [0, 0, 0, 1, 2] (or shorter path via ε)

// Simplify (minimize) in place or return a new NFA
const simplified = nfa.minimize();
nfa.minimize(true);

// Convert to an equivalent complete DFA
const dfa = nfa.toDFA();
dfa.validateString("baab").accepted; // -> true
```

See the [NFA API Reference](/reference/nfa/) for all methods, guarantees, and edge cases.

## Sharing reactive `Map` stores (UI integration)

To bind a frontend reactive store (such as Svelte's `SvelteMap`) directly to the engine:

```ts
engine.setNodes(reactiveNodesMap);
engine.setTransitions(reactiveTransitionsMap);
```

Both `FSMEngine` and `DFA` preserve these `Map` references across operations, including `loadProject()`, `newProject()`, `minimize(true)`, and `fromRegex(regex, true)`.
