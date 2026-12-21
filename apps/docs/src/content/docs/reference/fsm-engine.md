---
title: FSMEngine API
description: Complete API reference for the base FSMEngine class in @fsm/engine.
---

Defined in `packages/engine/FSMEngine.ts`. Implements a free-form finite state machine (`EngineTypes.FREE`) with no restrictions on alphabet symbols or determinism. Deleted state and transition IDs are recycled using min-heaps (`min-heap-typed`).

## Constructor

### `new FSMEngine(name: string)`

Creates a new empty state machine in `EngineTypes.FREE` mode.

- **Throws** if `name.length < 5`.

## Properties

| Property | Type     | Description   |
| -------- | -------- | ------------- |
| `name`   | `string` | Project name. |

Protected internal stores: `type` (`EngineTypes`), `nodes` (`Map<number, State>`), `transitions` (`Map<number, Transition>`), `freeIds` (`MinHeap<number>`), `freeTrIds` (`MinHeap<number>`).

## Store & metadata methods

| Method                                                 | Return type               | Description                                                                                         |
| ------------------------------------------------------ | ------------------------- | --------------------------------------------------------------------------------------------------- |
| `getType()`                                            | `EngineTypes`             | Returns the current engine type (`FREE` for `FSMEngine`, `DFA` for `DFA`).                          |
| `setNodes(nodes: Map<number, State>)`                  | `void`                    | Replaces the internal nodes store with the provided `Map` reference (used for reactive UI binding). |
| `setTransitions(transitions: Map<number, Transition>)` | `void`                    | Replaces the internal transitions store with the provided `Map` reference.                          |
| `getStates()`                                          | `Map<number, State>`      | Returns the internal states map. Throws if undefined.                                               |
| `getTransitions()`                                     | `Map<number, Transition>` | Returns the internal transitions map. Throws if undefined.                                          |
| `getState(id: number)`                                 | `State`                   | Returns the state with the given ID. Throws if it does not exist.                                   |
| `getTransition(id: number)`                            | `Transition`              | Returns the transition with the given ID. Throws if it does not exist.                              |

## State & transition management

| Method                                                | Return type | Description                                                                                                                                                                                         |
| ----------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addState(value: string)`                             | `number`    | Adds a new intermediate state (`isStart: false`, `isEnd: false`) and returns its assigned ID (smallest recycled ID, or current `nodes.size`).                                                       |
| `setStart(id: number)`                                | `void`      | Marks state `id` as the start state and clears `isStart` on any previous start state. Throws if `id` does not exist.                                                                                |
| `setEnd(id: number)`                                  | `void`      | Marks state `id` as an accepting (end) state. Multiple end states are allowed. Throws if `id` does not exist.                                                                                       |
| `setIntermediate(id: number)`                         | `void`      | Sets both `isStart` and `isEnd` to `false` on state `id`. Throws if `id` does not exist.                                                                                                            |
| `addTransition(from: number, to: number, on: string)` | `number`    | Adds a directed transition from `from` to `to` consuming `on`. Self-loops (`from === to`) are stored in `state.transitions.self`. Returns the transition ID. Throws if either state does not exist. |
| `deleteState(id: number)`                             | `void`      | Deletes state `id`, deletes and detaches all incoming, outgoing, and self-loop transitions attached to it, and recycles the IDs. Throws if `id` does not exist.                                     |
| `deleteTransition(id: number)`                        | `void`      | Deletes transition `id`, removes it from its endpoints' transition sets, and recycles its ID. Throws if `id` does not exist.                                                                        |

## Query methods

| Method                                       | Return type | Description                                                                                       |
| -------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------- |
| `searchStates(value: string)`                | `number[]`  | Returns IDs of all states whose `value` strictly equals the argument.                             |
| `searchTransition(from: number, to: number)` | `number[]`  | Returns IDs of transitions shared by both `from` and `to`. Throws if either state does not exist. |
| `getTransitionsOn(on: string)`               | `number[]`  | Returns IDs of all transitions whose `on` label strictly equals the argument.                     |

## Transition tables

| Method                    | Return type       | Description                                                                                                                                                                                       |
| ------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `makeTransitionTable()`   | `TransitionTable` | Builds `{ table: Map<number, Map<string, number[]>>, alphabets: Set<string> }` containing every state (including states with no outgoing transitions) and every symbol appearing on a transition. |
| `getTransitionTableCSV()` | `string`          | Formats the transition table as CSV text, appending `(S)` to start states and `(E)` to end states.                                                                                                |

## Project lifecycle

| Method                     | Return type       | Description                                                                                                                |
| -------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `saveProject()`            | Serialized object | Returns `{ type, name, freeIds, freeTrIds, nodes, transitions }` with `Map` and `Set` instances converted to plain arrays. |
| `loadProject(projectData)` | `void`            | Restores `type`, `name`, min-heaps, `nodes`, and `transitions` in place (preserving `Map` references).                     |
| `newProject()`             | `void`            | Clears `nodes`, `transitions`, `freeIds`, and `freeTrIds`.                                                                 |
