<!--
    /* Copyright (C) 2026 Illindala Karthik Saiharsh - All Rights Reserved
     * You may use, distribute and modify this code under the
     * terms of the GPL V3 license.
     * I would prefer it if you provide credits, in case you use my code for your projects :)
     */ 
-->

<script lang="ts">
    import Popup from "../generic/Popup.svelte";
    import Button from "../ui/button/button.svelte";
    import Label from "../ui/label/label.svelte";
    import Input from "../ui/input/input.svelte";
    import { CircleCheck, CircleX } from "@lucide/svelte";
    import secondary_stores from "../../brain/extras.svelte";
    import ProjectClass from "../../brain/store.svelte";
    import { DFA, EngineTypes, EPSILON, NFA } from "@fsm/engine";

    let alphabetInput: string = $state("");

    const isNFA = $derived(
        ProjectClass.project_details.type === EngineTypes.NFA
    );

    // Pre-populate with existing alphabets whenever the popup opens
    $effect(() => {
        if (
            secondary_stores.show_lang_settings &&
            (ProjectClass.engine instanceof DFA ||
                ProjectClass.engine instanceof NFA)
        ) {
            alphabetInput = ProjectClass.engine.getAlphabets().join(", ");
        }
    });

    /**
     * Close the popup window
     */
    function handleCancel() {
        secondary_stores.show_lang_settings = false;
    }

    /**
     * Collects language alphabets as comma seperated values
     */
    function collectLanguageAlphabets() {
        const raw = Array.from(
            new Set(
                alphabetInput
                    .split(",")
                    .map((alph) => alph.trim())
                    .filter((alph) => alph.length > 0)
            )
        );
        const alphabets = isNFA
            ? raw.filter((alph) => alph !== EPSILON)
            : raw;

        if (!isNFA && alphabets.length === 0) {
            secondary_stores.openAlert(
                "info",
                "You have to enter atleast one alphabet!"
            );
            return;
        }

        if (
            ProjectClass.engine instanceof DFA ||
            ProjectClass.engine instanceof NFA
        ) {
            try {
                const existing = ProjectClass.engine.getAlphabets();
                const nextSet = new Set(alphabets);
                const removed = existing.filter((alph) => !nextSet.has(alph));
                const added = alphabets.filter(
                    (alph) => !existing.includes(alph)
                );

                if (removed.length > 0) {
                    ProjectClass.engine.removeAlphabets(...removed);
                    ProjectClass.syncTrPropStore();
                }
                if (added.length > 0) {
                    ProjectClass.engine.addAlphabets(...added);
                }
                secondary_stores.alphabet_version++;
            } catch (error) {
                secondary_stores.openAlert(
                    "info",
                    error instanceof Error
                        ? error.message
                        : "Could not update language alphabets."
                );
                return;
            }
        }

        handleCancel();
    }
</script>

{#if secondary_stores.show_lang_settings}
    <Popup
        title="Machine Settings"
        description="Configure Settings Specific to Machine Type"
        onClose={handleCancel}>
        <span class="w-full flex flex-col gap-2">
            <Label for="name"
                >Enter Language Alphabets for {EngineTypes[
                    ProjectClass.project_details.type
                ]}</Label>
            <Input
                id="name"
                type="text"
                placeholder="Enter Comma Seperated Alphabets..."
                bind:value={alphabetInput}
                onkeydown={(e: KeyboardEvent) => {
                    if (e.key === "Enter") collectLanguageAlphabets();
                }} />
            {#if isNFA}
                <p class="text-xs text-muted-foreground">
                    Epsilon ({EPSILON}) is available by default for NFA
                    transitions and will be appended alongside these alphabets.
                </p>
            {/if}
        </span>

        {#snippet footer()}
            <Button onclick={handleCancel} variant="secondary">
                <CircleX />
                Cancel</Button>
            <Button onclick={collectLanguageAlphabets}>
                <CircleCheck />
                Save</Button>
        {/snippet}
    </Popup>
{/if}
