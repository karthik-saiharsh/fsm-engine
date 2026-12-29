---
title: Working with DFAs
description: Configure alphabets, build deterministic transitions, validate strings, minimize DFAs, and convert between DFAs and regular expressions in the web editor.
---

Selecting **DFA** from the Machine Picker resets the workspace, switches the backend engine to the `DFA` class, and opens the **Machine Settings** popup so you can define your language alphabet.

## 1. Configure the language alphabet

In **Machine Settings**, enter one or more comma-separated symbols (for example: `0, 1` or `a, b`) and click **Save** (or press **Enter**).

- You must enter at least one non-empty alphabet symbol.
- Reopening **Machine Settings** pre-populates your current alphabets. Saving diffs added vs. removed symbols so transitions using kept symbols are preserved; removing a symbol deletes only the transitions using it (and cleans up their visual properties).
- You can reopen **Machine Settings** anytime using the settings icon next to the Machine Picker.

## 2. Build states and deterministic transitions

1. Activate **Add** mode and place your states on the canvas.
2. **Right-click** one state and mark it as **Start State**.
3. **Right-click** one or more states and mark them as **End State** (accepting states).
4. Activate **Connect** mode and click source → target (or the same state twice for a self-loop).
    - In DFA mode, Connect automatically calls `addAutoTransition()`, assigning the next unused alphabet symbol for the source state.
    - If the source state already has a transition for every symbol in the alphabet, an alert explains that no free symbols remain.
5. **Left-click** any transition to reassign its symbol using the alphabet picker. If the chosen symbol is already used by another transition leaving the same state, the editor swaps the two labels to preserve determinism.

## 3. Use Additional Functions

In DFA mode, the bottom dock shows an **Additional Functions** dropdown with four actions:

### Validate a String

Opens the **String Validator** floating window (visually unified across DFA and NFA modes):

- Enter any input string over your DFA's alphabet (leave empty to test the empty string) and click **Validate** or press **Enter**.
- The DFA must be **complete** — it needs a start state and exactly one outgoing transition per alphabet symbol from every state. If validation fails, an alert reports the missing transition or start state.
- When valid, the window displays a color-coded **String Accepted** (green, `text-success`) or **String Rejected** (red, `text-destructive`) header. When accepted, it also prints the accepted path directly beneath the status (`Path: q0 → q1 → ...`).
- Underneath is the step-by-step configuration trace:
    ```text
    = (q0, 101)
    = (q1, 01)
    = (q1, 1)
    = (q0, λ)
    ```
    The empty remaining string is displayed as `λ`.

### Minimize a DFA

Runs `minimize(true)` in place on the current DFA:

- Unreachable states are dropped.
- Equivalent states are merged using partition refinement.
- Resulting states get fresh IDs named `q0`, `q1`, ... with `q0` as the start state.
- The web editor clears stale node/transition visual properties and runs **Auto Layout** to neatly arrange the minimized graph.

### Regular Expression from DFA

Runs `toRegex()` (state elimination) on the current DFA and displays the resulting expression in an alert popup. Any error thrown by `toRegex()` is also surfaced in an alert popup.

:::note
The regex syntax uses `+` for union, `*` for Kleene star, and `()` for grouping, with `\` escaping special characters (`*`, `+`, `(`, `)`, `\`). Because `ε` is not part of this syntax, `toRegex()` throws an error if the DFA accepts no strings or accepts the empty string in a way that cannot be expressed without `ε`.
:::

### DFA from Regular Expression

Opens the **DFA from Regular Expression** popup:

- Displays the current DFA language alphabet and syntax reference (`+`, `*`, `()`, `\`).
- Enter a regular expression over the configured alphabet (for example `(a+b)*ab`) and click **Build DFA** or press **Enter**.
- Inline error messages are shown for malformed syntax or symbols outside the current alphabet.
- Building replaces the current DFA in place with the minimized equivalent DFA (`q0`, `q1`, ...) and runs **Auto Layout**.
- The **Build DFA** button is disabled until at least one alphabet symbol is configured in **Machine Settings**.

## 4. Inspect or export the transition table

Click **Transition Table** in the top bar at any time to view the full state × alphabet mapping (with `(S)` marking start states, `(E)` marking end states, and `(S)(E)` when a state is both) and export it as a CSV file.
