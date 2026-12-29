<!--
    /* Copyright (C) 2026 Illindala Karthik Saiharsh - All Rights Reserved
     * You may use, distribute and modify this code under the
     * terms of the GPL V3 license.
     * I would prefer it if you provide credits, in case you use my code for your projects :)
     */ 
-->

<script lang="ts">
    import ProjectClass from "../../brain/store.svelte";
    import Popup from "../generic/Popup.svelte";
    import Button from "../ui/button/button.svelte";
    import Label from "../ui/label/label.svelte";
    import Input from "../ui/input/input.svelte";
    import { CircleCheck, CircleX } from "@lucide/svelte";
    import secondary_stores from "../../brain/extras.svelte";
    import { DFA, EPSILON, NFA } from "@fsm/engine";

    let label = $state<undefined | string>(undefined);

    const transitions = ProjectClass.transitions;

    const availableAlphabets = $derived.by(() => {
        // Subscribe to alphabet changes so newly added symbols appear immediately
        void secondary_stores.alphabet_version;
        if (!ProjectClass.togglers.show_tr_customizer) return [];
        if (ProjectClass.engine instanceof DFA) {
            return ProjectClass.engine.getAlphabets();
        }
        if (ProjectClass.engine instanceof NFA) {
            return [...ProjectClass.engine.getAlphabets(), EPSILON];
        }
        return [];
    });

    const isRestricted = $derived(
        ProjectClass.engine instanceof DFA || ProjectClass.engine instanceof NFA
    );

    // Start from the label of the transition being edited each time the popup opens
    $effect(() => {
        if (ProjectClass.togglers.show_tr_customizer) {
            label = transitions.get(secondary_stores.current_tr!)?.on;
        }
    });

    function handleSave() {
        const id = secondary_stores.current_tr;

        if (id !== null && label !== undefined) {
            if (ProjectClass.engine instanceof DFA) {
                try {
                    ProjectClass.engine.editLabel(id, label, true);
                } catch (error) {
                    secondary_stores.openAlert(
                        "info",
                        error instanceof Error
                            ? error.message
                            : "Could not update the transition label."
                    );
                    return;
                }
            } else if (ProjectClass.engine instanceof NFA) {
                try {
                    ProjectClass.engine.editLabel(id, label);
                } catch (error) {
                    secondary_stores.openAlert(
                        "info",
                        error instanceof Error
                            ? error.message
                            : "Could not update the transition label."
                    );
                    return;
                }
            } else {
                // And for FreeStyle, simple edit the label in place
                transitions.set(id, { ...transitions.get(id)!, on: label });
            }
        }

        handleCancel();
    }

    function handleCancel() {
        secondary_stores.current_tr = null;
        ProjectClass.togglers.show_tr_customizer = false;
    }
</script>

{#if ProjectClass.togglers.show_tr_customizer}
    <Popup
        title="Transition Properties"
        description="Change Transition Label"
        onClose={handleCancel}>
        {#if isRestricted}
            <!-- If not in free style, then there is a restriction on the language alphabets -->
            <!-- Only show the available alphabets (plus ε for NFA) to pick from -->

            <p class="font-bold text-base">
                Choose Alphabet for this transition
            </p>

            <div class="w-85 h-max-50 overflow-scroll flex flex-wrap gap-5">
                {#each availableAlphabets as alph}
                    <Button
                        onclick={() => (label = alph)}
                        variant={label === alph ? "default" : "outline"}
                        >{alph}</Button>
                {/each}
            </div>
        {:else}
            <span class="w-full flex flex-col gap-2">
                <Label for="name">Transition Label</Label>
                <Input id="name" type="text" bind:value={label} />
            </span>
        {/if}

        {#snippet footer()}
            <Button onclick={handleCancel} variant="secondary">
                <CircleX />
                Cancel</Button>
            <Button onclick={handleSave}>
                <CircleCheck />
                Save</Button>
        {/snippet}
    </Popup>
{/if}
