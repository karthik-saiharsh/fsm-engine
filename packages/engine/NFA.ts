/* Copyright (C) 2026 Illindala Karthik Saiharsh - All Rights Reserved
 * You may use, distribute and modify this code under the
 * terms of the GPL V3 license.
 * I would prefer it if you provide credits, in case you use my code for your projects :)
 */

import { DFA } from "./DFA";
import { FSMEngine } from "./FSMEngine";
import { EngineTypes } from "./utils/types";

/** Symbol used to represent an empty (epsilon) transition in an NFA. */
export const EPSILON: string = "ε";

/**
 * Everything an NFA needs to be saved and restored.
 * `languageAlphabet` and `startState` are optional so that projects saved
 * before they were stored can still be loaded.
 */
export type NFAProjectData = ReturnType<FSMEngine["saveProject"]> & {
    languageAlphabet?: string[];
    startState?: number | undefined;
};

/**
 * Result returned by {@link NFA.validateString}.
 */
export interface NFAValidationResult {
    /**
     * Active state-ID sets at each step of parsing.
     * Index `0` is the ε-closure of the start state; index `i` is the active
     * set after consuming the `i`-th input character.
     */
    steps: number[][];
    /**
     * One concrete accepting sequence of state IDs (including any ε-moves),
     * or `null` when the string is rejected.
     */
    acceptingPath: number[] | null;
    /** The original input string. */
    str: string;
    /** Whether the NFA accepts the string. */
    accepted: boolean;
}

/**
 * Non-deterministic Finite Automaton (with optional ε-transitions).
 *
 * Extends {@link FSMEngine} with alphabet management, ε-transitions,
 * ε-closure computation, string acceptance checking, bisimulation-based
 * minimization (with ε-elimination and dead/unreachable state trimming),
 * and subset-construction conversion to a complete {@link DFA}.
 */
export class NFA extends FSMEngine {
    /** Set of all non-ε language alphabet symbols for this automaton. */
    languageAlphabet: Set<string>;

    /** Reference ID of the current start state, if set. */
    startState: number | undefined;

    constructor(name: string) {
        super(name);
        this.type = EngineTypes.NFA;
        this.languageAlphabet = new Set<string>();
    }

    /**
     * Mark a state as the start state.
     * @param id Reference ID of the start state
     */
    override setStart(id: number): void {
        super.setStart(id);
        this.startState = id;
    }

    /**
     * Demote a state to intermediate (clears both start and end flags).
     * If it was the start state, the NFA is left without one.
     * @param id Reference ID of the state
     */
    override setIntermediate(id: number): void {
        super.setIntermediate(id);

        if (id === this.startState) {
            this.startState = undefined;
        }
    }

    /**
     * Delete a state and all transitions attached to it.
     * If it was the start state, the NFA is left without one.
     * @param id Reference ID of the state to delete
     */
    override deleteState(id: number): void {
        super.deleteState(id);

        if (id === this.startState) {
            this.startState = undefined;
        }
    }

    /********* ALPHABET MANAGEMENT *********/

    /**
     * Add one or more symbols to the NFA's language alphabet.
     * Epsilon ({@link EPSILON}) is always allowed for transitions and cannot be
     * added as a regular input symbol.
     * @param alphs One or more alphabet symbols passed as variadic arguments
     */
    addAlphabets(...alphs: string[]): void {
        for (const alph of alphs) {
            if (alph === EPSILON) {
                throw new Error(
                    `"${EPSILON}" is reserved for epsilon transitions and cannot be added to the language alphabet.`
                );
            }
            this.languageAlphabet.add(alph);
        }
    }

    /**
     * Returns the language alphabet as a string array (excluding ε).
     */
    getAlphabets(): string[] {
        return Array.from(this.languageAlphabet);
    }

    /**
     * Remove one or more symbols from the language alphabet and delete all
     * transitions consuming those symbols.
     * @param alphs One or more alphabet symbols passed as variadic arguments
     */
    removeAlphabets(...alphs: string[]): void {
        for (const alph of alphs) {
            this.verifyAlphExistance(alph);
            this.languageAlphabet.delete(alph);

            const badTransitions: number[] = this.getTransitionsOn(alph);
            for (const trId of badTransitions) {
                this.deleteTransition(trId);
            }
        }
    }

    /********* TRANSITION MANAGEMENT *********/

    /**
     * Add a transition between two states on either a symbol in
     * {@link languageAlphabet} or {@link EPSILON}.
     *
     * Multiple outgoing transitions on the same symbol are permitted, as long
     * as the exact `(from, to, on)` transition does not already exist.
     * @param from Source state reference ID
     * @param to Target state reference ID
     * @param on Input symbol or {@link EPSILON}
     * @returns Reference ID of the created transition
     */
    override addTransition(from: number, to: number, on: string): number {
        this.verifyStateExistance(from);
        this.verifyStateExistance(to);

        if (on !== EPSILON) {
            this.verifyAlphExistance(on);
        }

        if (this.findTransitionId(from, to, on) !== undefined) {
            throw new Error(
                `A transition from State ${from} to State ${to} on ${on} already exists.`
            );
        }

        return super.addTransition(from, to, on);
    }

    /**
     * Add an epsilon (empty) transition from `from` to `to`.
     * @param from Source state reference ID
     * @param to Target state reference ID
     * @returns Reference ID of the created ε-transition
     */
    addEpsilonTransition(from: number, to: number): number {
        return this.addTransition(from, to, EPSILON);
    }

    /**
     * Remove a transition identified by `(from, to, on)`.
     * @param from Source state reference ID
     * @param to Target state reference ID
     * @param on Input symbol or {@link EPSILON}
     */
    removeTransition(from: number, to: number, on: string): void {
        this.verifyStateExistance(from);
        this.verifyStateExistance(to);

        const id = this.findTransitionId(from, to, on);
        if (id === undefined) {
            throw new Error(
                `No transition from State ${from} to State ${to} on ${on} exists.`
            );
        }

        this.deleteTransition(id);
    }

    /**
     * Remove the epsilon transition from `from` to `to`.
     * @param from Source state reference ID
     * @param to Target state reference ID
     */
    removeEpsilonTransition(from: number, to: number): void {
        this.removeTransition(from, to, EPSILON);
    }

    /**
     * Returns reference IDs of all ε-transitions in the NFA.
     */
    getEpsilonTransitions(): number[] {
        return this.getTransitionsOn(EPSILON);
    }

    /**
     * Update the label of an existing transition.
     * @param id Reference ID of the transition to edit
     * @param newLabel Updated symbol (must be in {@link languageAlphabet} or {@link EPSILON})
     */
    editLabel(id: number, newLabel: string): void {
        this.verifyTransitionExistance(id);

        if (newLabel !== EPSILON) {
            this.verifyAlphExistance(newLabel);
        }

        const tr = this.getTransition(id);
        if (tr.on === newLabel) return;

        const duplicateId = this.findTransitionId(tr.from, tr.to, newLabel);
        if (duplicateId !== undefined && duplicateId !== id) {
            throw new Error(
                `A transition from State ${tr.from} to State ${tr.to} on ${newLabel} already exists.`
            );
        }

        this.transitions.set(id, { ...tr, on: newLabel });
    }

    /********* NFA OPERATIONS *********/

    /**
     * Compute the ε-closure of a single state or set of states: all states
     * reachable using zero or more ε-transitions.
     * @param states Single state ID or iterable of state IDs
     */
    getEpsilonClosure(states: number | Iterable<number>): Set<number> {
        const initial: number[] =
            typeof states === "number" ? [states] : Array.from(states);

        const closure = new Set<number>();
        const stack: number[] = [];

        for (const id of initial) {
            this.verifyStateExistance(id);
            if (!closure.has(id)) {
                closure.add(id);
                stack.push(id);
            }
        }

        while (stack.length > 0) {
            const current = stack.pop()!;
            const state = this.getState(current);
            const outgoing = state.transitions.outgoing;

            for (const trId of outgoing) {
                const tr = this.transitions.get(trId);
                if (tr && tr.on === EPSILON && !closure.has(tr.to)) {
                    closure.add(tr.to);
                    stack.push(tr.to);
                }
            }
        }

        return closure;
    }

    /**
     * Compute the set of states reachable from `states` by consuming a single
     * input symbol (without following subsequent ε-transitions).
     * @param states Iterable of source state IDs
     * @param symbol Input symbol to consume
     */
    move(states: Iterable<number>, symbol: string): Set<number> {
        if (symbol !== EPSILON) {
            this.verifyAlphExistance(symbol);
        }

        const reached = new Set<number>();

        for (const id of states) {
            this.verifyStateExistance(id);
            const state = this.getState(id);
            const outgoingOrSelf = state.transitions.outgoing.union(
                state.transitions.self
            );

            for (const trId of outgoingOrSelf) {
                const tr = this.transitions.get(trId);
                if (tr && tr.on === symbol) {
                    reached.add(tr.to);
                }
            }
        }

        return reached;
    }

    /**
     * Parse an input string and check whether the NFA accepts it.
     * Uses subset simulation across ε-closures and reconstructs one concrete
     * accepting path (safe in the presence of ε-cycles).
     * @param str String to evaluate
     */
    validateString(str: string): NFAValidationResult {
        this.verifyStartState();

        const start = this.startState!;
        let active: Set<number> = this.getEpsilonClosure(start);
        const steps: number[][] = [sortNumbers(active)];

        for (let i = 0; i < str.length; i++) {
            const letter = str.charAt(i);
            this.verifyAlphExistance(letter);

            const nextAfterSymbol = this.move(active, letter);
            active = this.getEpsilonClosure(nextAfterSymbol);
            steps.push(sortNumbers(active));
        }

        const accepted = Array.from(active).some(
            (id) => this.getState(id).isEnd
        );

        return {
            steps,
            acceptingPath: accepted ? this.findAcceptingPath(str) : null,
            str,
            accepted,
        };
    }

    /**
     * Convert this NFA to an equivalent, complete {@link DFA} using subset
     * (powerset) construction. Empty target sets become a dead/trap state.
     *
     * Resulting DFA states are named `q0`, `q1`, ... with `q0` as the start state.
     * @returns A new {@link DFA} instance accepting the same language
     */
    toDFA(): DFA {
        this.verifyStartState();

        const alphabet = this.getAlphabets();
        const startClosure = this.getEpsilonClosure(this.startState!);

        const subsets: Set<number>[] = [startClosure];
        const indexOfSubset = new Map<string, number>([
            [subsetKey(startClosure), 0],
        ]);
        const delta: number[][] = [];

        for (let i = 0; i < subsets.length; i++) {
            const current = subsets[i]!;
            const row: number[] = [];

            for (const symbol of alphabet) {
                const target = this.getEpsilonClosure(
                    this.move(current, symbol)
                );
                const key = subsetKey(target);

                let targetIndex = indexOfSubset.get(key);
                if (targetIndex === undefined) {
                    targetIndex = subsets.length;
                    indexOfSubset.set(key, targetIndex);
                    subsets.push(target);
                }

                row.push(targetIndex);
            }

            delta.push(row);
        }

        const dfa = new DFA(this.name);
        if (alphabet.length > 0) {
            dfa.addAlphabets(...alphabet);
        }

        for (let i = 0; i < subsets.length; i++) {
            dfa.addState(`q${i}`);
        }

        dfa.setStart(0);

        for (let i = 0; i < subsets.length; i++) {
            const subset = subsets[i]!;
            for (const stateId of subset) {
                if (this.getState(stateId).isEnd) {
                    dfa.setEnd(i);
                    break;
                }
            }
        }

        for (let from = 0; from < delta.length; from++) {
            const row = delta[from]!;
            for (let symIdx = 0; symIdx < alphabet.length; symIdx++) {
                const to = row[symIdx]!;
                const symbol = alphabet[symIdx]!;
                dfa.addTransition(from, to, symbol);
            }
        }

        return dfa;
    }

    /**
     * Reduce this NFA to an equivalent smaller NFA by:
     * 1. Eliminating ε-transitions via ε-closures.
     * 2. Removing unreachable states (not reachable from the start state) and
     *    dead states (cannot reach any accepting state, while preserving the
     *    start state for empty-language NFAs).
     * 3. Merging forward-bisimilar states via partition refinement.
     *
     * Note: Exact global NFA minimization is PSPACE-complete, so this method
     * uses sound polynomial-time reduction that never explodes exponentially
     * and preserves the exact language. Resulting states are assigned fresh IDs
     * and named `q0`, `q1`, ... with `q0` as the start state.
     *
     * @param inPlace If true, replaces this NFA in place while preserving its
     *   internal `Map` references (for reactive UI stores)
     * @returns The minimized NFA (`this` when `inPlace` is true)
     */
    minimize(inPlace: boolean = false): NFA {
        this.verifyStartState();

        const alphabet = this.getAlphabets();
        const startId = this.startState!;

        // 1. Build ε-free transition map over existing state IDs
        const epsFreeDelta = new Map<number, Map<string, Set<number>>>();
        const acceptingOriginals = new Set<number>();

        for (const stateId of this.nodes.keys()) {
            const closure = this.getEpsilonClosure(stateId);
            for (const cId of closure) {
                if (this.getState(cId).isEnd) {
                    acceptingOriginals.add(stateId);
                    break;
                }
            }

            const symbolMap = new Map<string, Set<number>>();
            for (const symbol of alphabet) {
                const targets = this.getEpsilonClosure(
                    this.move(closure, symbol)
                );
                if (targets.size > 0) {
                    symbolMap.set(symbol, targets);
                }
            }
            epsFreeDelta.set(stateId, symbolMap);
        }

        // 2. Forward reachability from start state
        const reachable: number[] = [startId];
        const reachableSet = new Set<number>([startId]);
        for (let i = 0; i < reachable.length; i++) {
            const symbolMap = epsFreeDelta.get(reachable[i]!);
            if (!symbolMap) continue;

            for (const targets of symbolMap.values()) {
                for (const next of targets) {
                    if (!reachableSet.has(next)) {
                        reachableSet.add(next);
                        reachable.push(next);
                    }
                }
            }
        }

        // 3. Backward reachability (co-reachability) to accepting states
        const reverseAdj = new Map<number, Set<number>>();
        for (const stateId of reachable) {
            const symbolMap = epsFreeDelta.get(stateId);
            if (!symbolMap) continue;

            for (const targets of symbolMap.values()) {
                for (const next of targets) {
                    if (!reachableSet.has(next)) continue;
                    let preds = reverseAdj.get(next);
                    if (!preds) {
                        preds = new Set<number>();
                        reverseAdj.set(next, preds);
                    }
                    preds.add(stateId);
                }
            }
        }

        const coReachable = new Set<number>();
        const revQueue: number[] = [];
        for (const stateId of reachable) {
            if (acceptingOriginals.has(stateId)) {
                coReachable.add(stateId);
                revQueue.push(stateId);
            }
        }

        for (let i = 0; i < revQueue.length; i++) {
            const preds = reverseAdj.get(revQueue[i]!);
            if (!preds) continue;

            for (const pred of preds) {
                if (!coReachable.has(pred)) {
                    coReachable.add(pred);
                    revQueue.push(pred);
                }
            }
        }

        // Keep start state even if the language is empty
        coReachable.add(startId);
        const liveStates = reachable.filter((id) => coReachable.has(id));

        // 4. Forward bisimulation partition refinement over live states
        const groupByKey = (
            keyOf: (stateId: number) => string
        ): { groupOf: Map<number, number>; count: number } => {
            const keyToGroup = new Map<string, number>();
            const groupOf = new Map<number, number>();

            for (const stateId of liveStates) {
                const key = keyOf(stateId);
                let group = keyToGroup.get(key);
                if (group === undefined) {
                    group = keyToGroup.size;
                    keyToGroup.set(key, group);
                }
                groupOf.set(stateId, group);
            }

            return { groupOf, count: keyToGroup.size };
        };

        let partition = groupByKey((id) =>
            acceptingOriginals.has(id) ? "1" : "0"
        );

        while (true) {
            const current = partition.groupOf;
            const prevCount = partition.count;
            const refined = groupByKey((stateId) => {
                const symbolMap = epsFreeDelta.get(stateId);
                const sigParts: string[] = [String(current.get(stateId))];

                for (const symbol of alphabet) {
                    const targets = symbolMap?.get(symbol);
                    if (!targets) {
                        sigParts.push("");
                        continue;
                    }

                    const groupIds = new Set<number>();
                    for (const next of targets) {
                        if (!coReachable.has(next)) continue;
                        const g = current.get(next);
                        if (g !== undefined) groupIds.add(g);
                    }
                    sigParts.push(sortNumbers(groupIds).join(","));
                }

                return sigParts.join("|");
            });

            partition = refined;
            if (refined.count === prevCount) break;
        }

        // 5. Build the reduced NFA (start state's group is always 0 because liveStates[0] === startId)
        const minimized = new NFA(this.name);
        if (alphabet.length > 0) {
            minimized.addAlphabets(...alphabet);
        }

        for (let g = 0; g < partition.count; g++) {
            minimized.addState(`q${g}`);
        }

        const startGroup = partition.groupOf.get(startId)!;
        minimized.setStart(startGroup);

        const addedAccepting = new Set<number>();
        const addedEdges = new Set<string>();

        for (const stateId of liveStates) {
            const fromGroup = partition.groupOf.get(stateId)!;

            if (
                acceptingOriginals.has(stateId) &&
                !addedAccepting.has(fromGroup)
            ) {
                addedAccepting.add(fromGroup);
                minimized.setEnd(fromGroup);
            }

            const symbolMap = epsFreeDelta.get(stateId);
            if (!symbolMap) continue;

            for (const symbol of alphabet) {
                const targets = symbolMap.get(symbol);
                if (!targets) continue;

                for (const next of targets) {
                    if (!coReachable.has(next)) continue;
                    const toGroup = partition.groupOf.get(next)!;
                    const edgeKey = `${fromGroup}|${toGroup}|${symbol}`;
                    if (!addedEdges.has(edgeKey)) {
                        addedEdges.add(edgeKey);
                        minimized.addTransition(fromGroup, toGroup, symbol);
                    }
                }
            }
        }

        return inPlace ? this.replaceWith(minimized) : minimized;
    }

    /********* PROJECT LIFECYCLE *********/

    /**
     * Save working state, including the language alphabet and start state.
     */
    override saveProject(): NFAProjectData {
        return {
            ...super.saveProject(),
            languageAlphabet: this.getAlphabets(),
            startState: this.startState,
        };
    }

    /**
     * Restore the NFA from a previously saved project data object.
     * Older snapshots missing `languageAlphabet` or `startState` are repaired
     * from transitions (excluding ε) and state `isStart` flags.
     * @param projectData Data object generated by {@link saveProject}
     */
    override loadProject(projectData: NFAProjectData): void {
        super.loadProject(projectData);

        const alphabets =
            projectData.languageAlphabet ??
            projectData.transitions
                .map(({ transition }) => transition.on)
                .filter((symbol) => symbol !== EPSILON);

        this.languageAlphabet.clear();
        this.addAlphabets(...alphabets);

        this.startState =
            projectData.startState ??
            Array.from(this.nodes.values()).find((state) => state.isStart)?.id;
    }

    /**
     * Reset this NFA to an empty project.
     */
    override newProject(): void {
        super.newProject();
        this.languageAlphabet.clear();
        this.startState = undefined;
    }

    /********* HELPER FUNCTIONS *********/

    /**
     * Find one concrete accepting path of state IDs (including ε-moves) for an
     * accepted string using BFS over `(stateId, inputIndex)` configurations.
     */
    private findAcceptingPath(str: string): number[] | null {
        interface SearchNode {
            stateId: number;
            index: number;
            parent: SearchNode | null;
        }

        const start = this.startState!;
        const startNode: SearchNode = {
            stateId: start,
            index: 0,
            parent: null,
        };
        const visited = new Set<string>([`${start}|0`]);
        const queue: SearchNode[] = [startNode];

        for (let q = 0; q < queue.length; q++) {
            const node = queue[q]!;

            if (
                node.index === str.length &&
                this.getState(node.stateId).isEnd
            ) {
                const path: number[] = [];
                let cursor: SearchNode | null = node;
                while (cursor !== null) {
                    path.push(cursor.stateId);
                    cursor = cursor.parent;
                }
                path.reverse();
                return path;
            }

            const state = this.getState(node.stateId);
            const outgoingOrSelf = state.transitions.outgoing.union(
                state.transitions.self
            );
            const expectedSymbol =
                node.index < str.length ? str.charAt(node.index) : null;

            for (const trId of outgoingOrSelf) {
                const tr = this.transitions.get(trId);
                if (!tr) continue;

                let nextIndex: number | null = null;
                if (tr.on === EPSILON) {
                    nextIndex = node.index;
                } else if (
                    expectedSymbol !== null &&
                    tr.on === expectedSymbol
                ) {
                    nextIndex = node.index + 1;
                }

                if (nextIndex === null) continue;

                const visitKey = `${tr.to}|${nextIndex}`;
                if (!visited.has(visitKey)) {
                    visited.add(visitKey);
                    queue.push({
                        stateId: tr.to,
                        index: nextIndex,
                        parent: node,
                    });
                }
            }
        }

        return null;
    }

    /**
     * Find the transition ID matching an exact `(from, to, on)` tuple.
     */
    private findTransitionId(
        from: number,
        to: number,
        on: string
    ): number | undefined {
        const state = this.getState(from);
        const candidates =
            from === to ? state.transitions.self : state.transitions.outgoing;

        for (const trId of candidates) {
            const tr = this.transitions.get(trId);
            if (tr && tr.to === to && tr.on === on) {
                return trId;
            }
        }

        return undefined;
    }

    /**
     * Replace this NFA's contents with `other` while keeping the same `Map`
     * references so reactive UI stores stay synchronized.
     */
    private replaceWith(other: NFA): NFA {
        this.loadProject(other.saveProject());
        return this;
    }

    private verifyAlphExistance(alph: string): void {
        if (!this.languageAlphabet.has(alph)) {
            throw new Error(
                `Alphabet ${alph} doesn't exist in grammar of project ${this.name}.`
            );
        }
    }

    private verifyStartState(): void {
        if (this.startState === undefined) {
            throw new Error("Start State Does not exist");
        }
        if (
            !this.nodes.has(this.startState) ||
            !this.getState(this.startState).isStart
        ) {
            this.startState = undefined;
            throw new Error("Start State Does not exist");
        }
    }
}

/********* MODULE HELPERS *********/

function sortNumbers(values: Iterable<number>): number[] {
    return Array.from(values).sort((a, b) => a - b);
}

function subsetKey(subset: Set<number>): string {
    return sortNumbers(subset).join(",");
}
