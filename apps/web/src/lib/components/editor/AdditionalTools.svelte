<!--
    /* Copyright (C) 2026 Illindala Karthik Saiharsh - All Rights Reserved
     * You may use, distribute and modify this code under the
     * terms of the GPL V3 license.
     * I would prefer it if you provide credits, in case you use my code for your projects :)
     */ 
-->

<script lang="ts">
    import * as DropdownMenu from "../ui/dropdown-menu/index";
    import Button from "../ui/button/button.svelte";
    import secondary_stores from "../../brain/extras.svelte";
    import ProjectClass from "../../brain/store.svelte";
    import { EngineTypes } from "@fsm/engine";

    const isDFA = $derived(
        ProjectClass.project_details.type === EngineTypes.DFA
    );
    const isNFA = $derived(
        ProjectClass.project_details.type === EngineTypes.NFA
    );

    function openStringValidator() {
        secondary_stores.show_string_validator = true;
    }

    function openRegexToDFA() {
        secondary_stores.show_regex_to_dfa = true;
    }

    function getRegex() {
        if ("toRegex" in ProjectClass.engine) {
            try {
                const regex = ProjectClass.engine.toRegex();
                secondary_stores.openAlert(
                    "info",
                    "Regular Expression of your DFA: " + regex
                );
            } catch (e) {
                secondary_stores.openAlert(
                    "info",
                    e instanceof Error
                        ? e.message
                        : "Could not generate a regular expression from this DFA."
                );
            }
        }
    }
</script>

<DropdownMenu.Root>
    <DropdownMenu.Trigger>
        <Button variant="outline">Additional Functions</Button>
    </DropdownMenu.Trigger>

    <DropdownMenu.Content class="w-fit" align="start">
        <DropdownMenu.Group>
            <DropdownMenu.Item
                class="px-4 py-2 my-0.5"
                onclick={openStringValidator}
                >Validate a String</DropdownMenu.Item>

            {#if isDFA}
                <DropdownMenu.Item
                    class="px-4 py-2 my-0.5"
                    onclick={() => ProjectClass.minimizeMachine()}
                    >Minimize a DFA</DropdownMenu.Item>

                <DropdownMenu.Item class="px-4 py-2 my-0.5" onclick={getRegex}
                    >Regular Expression from DFA</DropdownMenu.Item>

                <DropdownMenu.Item
                    class="px-4 py-2 my-0.5"
                    onclick={openRegexToDFA}
                    >DFA from Regular Expression</DropdownMenu.Item>
            {/if}

            {#if isNFA}
                <DropdownMenu.Item
                    class="px-4 py-2 my-0.5"
                    onclick={() => ProjectClass.minimizeMachine()}
                    >Simplify (Minimize) NFA</DropdownMenu.Item>

                <DropdownMenu.Item
                    class="px-4 py-2 my-0.5"
                    onclick={() => ProjectClass.convertNFAToDFA()}
                    >Convert NFA to DFA</DropdownMenu.Item>
            {/if}
        </DropdownMenu.Group>
    </DropdownMenu.Content>
</DropdownMenu.Root>
