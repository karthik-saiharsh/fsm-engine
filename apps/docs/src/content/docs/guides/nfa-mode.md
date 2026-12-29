---
title: Working with NFAs
description: Configure alphabets with default epsilon transitions, validate strings, simplify NFAs in place, and convert NFAs to DFAs in the web editor.
---

Selecting **NFA** from the Machine Picker resets the workspace, switches the backend engine to the `NFA` class, and opens the **Machine Settings** popup so you can configure your language alphabet.

## 1. Configure the language alphabet

In **Machine Settings**, enter comma-separated symbols (for example: `0, 1` or `a, b`) and click **Save** (or press **Enter**).

- **Epsilon (`ε`) is available by default** in NFA mode and is automatically appended alongside the alphabets you enter. If you type `ε` in the input, it is stripped cleanly because `ε` is reserved for empty transitions.
- Leaving the alphabet input empty is allowed in NFA mode if you want an `ε`-only automaton.
- Reopening **Machine Settings** pre-populates your current alphabets. Saving diffs added vs. removed symbols so transitions on kept symbols are preserved.

## 2. Build states and non-deterministic transitions

1. Activate **Add** mode and place your states on the canvas.
2. **Right-click** a state to mark it as **Start State** or **End State** (a state can be both).
3. Activate **Connect** mode and click source → target (or click the same state twice for a self-loop).
    - The editor assigns the next unused label for that `(from, to)` pair, starting with `ε` and then your configured alphabet symbols.
    - Multiple transitions between the same two states on different symbols are stacked cleanly on the canvas.
4. **Left-click** any transition label to pick a symbol from your configured alphabet **or `ε`**. Attempting to create a duplicate `(from, to, label)` edge displays an alert.

## 3. Use Additional Functions

In NFA mode, the bottom dock shows an **Additional Functions** dropdown with three actions:

### Validate a String

Opens the **String Validator** window (visually unified with DFA mode):

- Enter any input string over your NFA's alphabet (leave empty to test `ε`) and click **Validate** or press **Enter**.
- Displays a color-coded **String Accepted** (green, `text-success`) or **String Rejected** (red, `text-destructive`) status header.
- When accepted, shows a concrete accepting path directly beneath the status (`Path: q0 → q1 → q2`, including any `ε`-moves).
- Shows the step-by-step active state-set trace:
    - Single active state: `= (q0, ab)`
    - Multiple active states: `= ({q0, q1}, b)`
    - Empty active set: `= (∅, λ)`
- Switching machine types (for example via **Convert NFA to DFA**) automatically clears any stale validation results.

### Simplify (Minimize) NFA

Runs `minimize(true)` in place on the current NFA:

- Eliminates `ε`-transitions via `ε`-closures.
- Drops unreachable states and dead states (states that cannot reach any accepting state), while preserving the start state for empty-language NFAs.
- Merges forward-bisimilar states via partition refinement without exponential blowup.
- Rebuilds visual properties and runs **Auto Layout** automatically.

### Convert NFA to DFA

Runs `toDFA()` (subset/powerset construction) and **automatically switches the active machine type in the UI from NFA to DFA**:

- The Machine Picker, **Additional Functions** menu, **Machine Settings**, **Transition Customizer**, **String Validator**, and **Transition Table** all update immediately to DFA mode.
- The resulting DFA is complete (including a dead/trap state if needed) and arranged with **Auto Layout**.

## 4. Inspect or export the transition table

Click **Transition Table** in the top bar to view the full state × alphabet mapping:

- Always includes your configured alphabets **plus the `ε` column** in NFA mode, even before transitions are drawn on those symbols.
- Cells with multiple target states are displayed as comma-separated lists (for example `q0(S), q1`).
- Start-and-end states are labeled `(S)(E)`.
- Clicking **Export Data as CSV** downloads a valid CSV file with multi-target cells quoted (for example `"q0(S),q1"`).
- Scrolling is handled solely by the floating window container.
