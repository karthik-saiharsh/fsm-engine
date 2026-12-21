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
    import { DFA } from "@fsm/engine";

    let regexInput: string = $state("");
    let errorMessage: string | null = $state(null);

    const alphabets = $derived(
        secondary_stores.show_regex_to_dfa && ProjectClass.engine instanceof DFA
            ? ProjectClass.engine.getAlphabets()
            : []
    );

    $effect(() => {
        if (secondary_stores.show_regex_to_dfa) {
            errorMessage = null;
        }
    });

    function handleCancel() {
        secondary_stores.show_regex_to_dfa = false;
        regexInput = "";
        errorMessage = null;
    }

    function handleBuild() {
        const result = ProjectClass.buildFromRegex(regexInput.trim());

        if (!result.success) {
            errorMessage = result.error;
            return;
        }

        handleCancel();
    }
</script>

{#if secondary_stores.show_regex_to_dfa}
    <Popup
        title="DFA from Regular Expression"
        description="Build a minimized DFA matching a regular expression"
        onClose={handleCancel}>
        <span class="w-full flex flex-col gap-2">
            <Label for="regex-input">Regular Expression</Label>
            <Input
                id="regex-input"
                type="text"
                placeholder="e.g. (a+b)*ab"
                bind:value={regexInput}
                onkeydown={(e: KeyboardEvent) => {
                    if (e.key === "Enter") handleBuild();
                }} />
            <p class="text-xs text-muted-foreground">
                Syntax: <code>+</code> union, <code>*</code> repetition,
                <code>()</code> grouping, <code>\</code> escape.
            </p>
            <p class="text-xs text-muted-foreground">
                {#if alphabets.length > 0}
                    Current alphabet: {alphabets.join(", ")}
                {:else}
                    No alphabet configured yet. Set one in Machine Settings
                    first.
                {/if}
            </p>
            {#if errorMessage}
                <p class="text-xs text-destructive">{errorMessage}</p>
            {/if}
        </span>

        {#snippet footer()}
            <Button onclick={handleCancel} variant="secondary">
                <CircleX />
                Cancel</Button>
            <Button onclick={handleBuild} disabled={alphabets.length === 0}>
                <CircleCheck />
                Build DFA</Button>
        {/snippet}
    </Popup>
{/if}
