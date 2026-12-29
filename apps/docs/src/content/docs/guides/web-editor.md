---
title: Visual Web Editor
description: Learn how to create, edit, pan, zoom, lay out, and export state machines using the FSM Engine web editor.
---

The web editor (`apps/web`) provides an interactive Konva canvas for designing and inspecting finite state machines. When you open the app, you start on a launch screen and enter the editor in **Free Style** mode by default.

## Top bar controls

| Control                          | Action                                                                                                                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **New**                          | Prompts for confirmation, then clears the canvas and resets project metadata while keeping the current machine type.                                                              |
| **Save**                         | Opens the Save Project dialog to download a `.fsm` JSON file or export the canvas as a PNG image (`1x`, `2x`, or `3x` pixel ratio).                                               |
| **Open**                         | Opens a file picker for `.fsm` or `.json` files and restores both engine state (automatically instantiating `FSMEngine`, `DFA`, or `NFA`) and visual layout.                      |
| **Project name & Settings icon** | Displays the project name and opens Project Details to edit the name, author, and creation date.                                                                                  |
| **Machine Picker**               | Switches between machine types. **Free Style**, **DFA**, and **NFA** are currently available; PDA, NPDA, Moore, Mealy, and Turing show an info notice.                            |
| **Machine Settings icon**        | Disabled in Free Style mode. Opens language settings (alphabet configuration) for DFA and NFA modes.                                                                              |
| **Grid On / Off**                | Toggles the background grid overlay on the canvas.                                                                                                                                |
| **Auto Layout**                  | Runs Dagre left-to-right graph layout (`LR`) and smoothly animates nodes into position over 600 ms.                                                                               |
| **Transition Table**             | Opens a floating window displaying the current transition table (including configured alphabets, `ε` in NFA mode, and multi-target cells), with an **Export Data as CSV** button. |
| **Github**                       | Opens the project repository in a new tab.                                                                                                                                        |

## Bottom dock modes

Click a mode button in the bottom dock to activate it; click it again to return to normal selection mode (`DockModes.NIL`).

| Mode                   | Canvas interaction                                                                                                                                                                                                                                               |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pan**                | First button in the dock. Shows a `grab` cursor (`grabbing` while dragging) and lets you drag anywhere on the canvas to pan the editor. Disables node/arrow dragging and ignores node/transition clicks while active. The background grid moves with the canvas. |
| **Add**                | Left-click anywhere on the canvas to place a new state right under the cursor (even after panning or zooming). State names are `q0`, `q1`, ...; deleted state numbers are reused.                                                                                |
| **Remove**             | Left-click any state (and all attached transitions) or any transition arrow to delete it.                                                                                                                                                                        |
| **Connect**            | Left-click a source state, then left-click a target state to draw a directed transition. Click the same state twice to create a self-loop.                                                                                                                       |
| **Zoom In / Zoom Out** | Zooms the canvas centered on the viewport. You can also zoom at the cursor position using your mouse wheel or trackpad scroll.                                                                                                                                   |

When you are in **DFA** or **NFA** mode, the dock also displays an **Additional Functions** dropdown. See [Working with DFAs](/guides/dfa-mode/) and [Working with NFAs](/guides/nfa-mode/) for details.

## Customizing states and transitions

### States (Node Properties)

- **Move**: Drag any state circle anywhere on the canvas (disabled while **Pan** mode is active).
- **Select**: Left-click a state outside Pan/Remove/Connect modes to select or deselect it.
- **Customize**: **Right-click** any state to open the **Node Properties** popup, where you can edit:
    - **State Name** (labels with 6 or more characters automatically expand the node radius to `50`)
    - **State Color** (color picker; stored with transparency)
    - **State Type**: toggle **Start State** (only one allowed at a time), **Intermediate State**, or **End State** (multiple allowed; a state can also be both start and end). Flags are cleared through `engine.setIntermediate(id)` before applying new flags so `startState` stays in sync.

### Transitions (Transition Properties)

- **Left-click** any transition to open the **Transition Properties** popup.
- In **Free Style** mode, you can type any custom label string (new transitions default to `"..."`).
- In **DFA** mode, you pick from the configured language alphabet buttons. If the chosen symbol is already assigned to another outgoing transition from the same state, the editor automatically swaps the two labels.
- In **NFA** mode, you pick from your configured alphabet symbols **plus `ε`** (available by default). Errors (such as duplicate `(from, to, label)` transitions) are shown in an alert popup.

## Exporting and saving

From **Save** in the top bar:

- **Download (`.fsm`)**: Saves a JSON snapshot containing both `backend` engine data and `frontend` metadata/theme/visual properties. See [File Formats](/reference/file-format/).
- **Download Image (PNG)**: Exports the Konva stage at `1x`, `2x`, or `3x` resolution as `<project-name>.png`.
