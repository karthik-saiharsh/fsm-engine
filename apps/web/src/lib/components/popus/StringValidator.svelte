<!--
    /* Copyright (C) 2026 Illindala Karthik Saiharsh - All Rights Reserved
     * You may use, distribute and modify this code under the
     * terms of the GPL V3 license.
     * I would prefer it if you provide credits, in case you use my code for your projects :)
     */ 
-->

<script lang="ts">
    import Window from "../generic/Window.svelte";
    import secondary_stores from "../../brain/extras.svelte";
    import {
        EngineTypes,
        type DFA,
        type NFAValidationResult,
    } from "@fsm/engine";
    import ProjectClass from "../../brain/store.svelte";
    import Input from "../ui/input/input.svelte";
    import Button from "../ui/button/button.svelte";
    import { EMPTY_STRING } from "../../brain/types";

    type ValidationOutcome =
        | ReturnType<DFA["validateString"]>
        | NFAValidationResult;

    let inputString: string = $state("");
    // Outcome of the last validation, null while there is nothing to show
    let result: ValidationOutcome | null = $state(null);

    // Clear stale results whenever the active machine type changes (e.g. NFA -> DFA)
    $effect(() => {
        void ProjectClass.project_details.type;
        result = null;
    });

    const acceptedPath = $derived.by(() => {
        if (!result || !result.accepted) return null;
        const ids = "path" in result ? result.path : result.acceptingPath;
        return ids ? ids.map(stateLabel).join(" → ") : null;
    });

    const traceSteps = $derived.by(() => {
        if (!result) return [];

        if ("path" in result) {
            return result.path.map((state, index) => ({
                stateText: stateLabel(state),
                remaining: result.str?.slice(index) ?? "",
            }));
        }

        return result.steps.map((activeSet, index) => ({
            stateText:
                activeSet.length === 0
                    ? "∅"
                    : activeSet.length === 1
                      ? stateLabel(activeSet[0]!)
                      : `{${activeSet.map(stateLabel).join(", ")}}`,
            remaining: result.str.slice(index),
        }));
    });

    /**
     * Format a state id safely in case the graph changed since last run
     */
    function stateLabel(id: number): string {
        return ProjectClass.nodes.get(id)?.value ?? `q${id}`;
    }

    /**
     * Function to handle Closing of the String Validator window
     */
    function closeWindow() {
        secondary_stores.show_string_validator = false;
        inputString = ""; // reset input
        result = null;
    }

    /** Validate the string entered */
    function validateString() {
        // Clear out any result from previous run
        result = null;

        if ("validateString" in ProjectClass.engine) {
            try {
                result = ProjectClass.engine.validateString(inputString);
            } catch (err) {
                if (err instanceof Error)
                    secondary_stores.openAlert("info", err.message);
                else console.log(err);
            }
        }
    }
</script>

<Window
    win_dim={{ width: 420, height: 260 }}
    title="String Validator"
    is_shown={secondary_stores.show_string_validator}
    {closeWindow}>
    <div class="flex flex-col justify-center items-center text-sm gap-5 mb-5">
        <p>
            Validate the acceptance of a string using a {EngineTypes[
                ProjectClass.project_details.type
            ]}
        </p>

        <span class="flex gap-5 justify-center items-center">
            <Input
                type="text"
                placeholder="Enter a string..."
                bind:value={inputString}
                onkeydown={(e: KeyboardEvent) => {
                    if (e.key === "Enter") validateString();
                }} />
            <Button onclick={validateString}>Validate</Button>
        </span>

        {#if result}
            <div class="flex flex-col items-center gap-1">
                <p
                    class="text-balance font-bold {result.accepted
                        ? 'text-success'
                        : 'text-destructive'}">
                    {result.accepted ? "String Accepted" : "String Rejected"}
                </p>

                {#if acceptedPath}
                    <p class="text-xs text-muted-foreground text-center px-2">
                        Path: {acceptedPath}
                    </p>
                {/if}
            </div>

            {#each traceSteps as step}
                <p>
                    = ({step.stateText}, {step.remaining.length === 0
                        ? EMPTY_STRING
                        : step.remaining})
                </p>
            {/each}
        {/if}
    </div>
</Window>
