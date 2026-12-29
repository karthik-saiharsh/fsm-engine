/* Copyright (C) 2026 Illindala Karthik Saiharsh - All Rights Reserved
 * You may use, distribute and modify this code under the
 * terms of the GPL V3 license.
 * I would prefer it if you provide credits, in case you use my code for your projects :)
 */

import type {
    DFAProjectData,
    EngineTypes,
    FSMEngine,
    NFAProjectData,
} from "@fsm/engine";

export interface ProjectDetailsType {
    name: string; // Project name
    author: string; // Project Author
    created: string; // Project Created At Date
    type: EngineTypes; // Type of the State Machine
}

export interface NodeProps {
    color: string;
    stroke: string;
    x: number;
    y: number;
    radius: number;
}

/** The look every node falls back to when it has no custom look of its own */
export type NodeLook = Pick<NodeProps, "color" | "stroke" | "radius">;

export interface TransitionProps {
    curvature: number;
    strokeWidth: number;
    stroke: string;
}

export enum DockModes {
    NIL,
    ADD,
    REMOVE,
    CONNECT,
    PAN,
}

export type FrontendProjectData = {
    project_details: ProjectDetailsType;
    theme: "dark" | "light";
    nodes_properties: Array<[number, PartialNodeProps]>;
    transition_properties: Array<[number, TransitionProps]>;
};

export type ProjectData = {
    frontend: FrontendProjectData;
    backend:
        | ReturnType<FSMEngine["saveProject"]>
        | DFAProjectData
        | NFAProjectData;
};

export type PartialNodeProps = Partial<NodeProps> & Pick<NodeProps, "x" | "y">;

export interface TransitionDraw {
    stroke: string | undefined;
    strokeWidth: number | undefined;
    fill: string | undefined;
    points: number[];
    tension: number | undefined;
    labels: LabelDraw[];
}

export interface LabelDraw {
    id: number;
    labelX: number;
    labelY: number;
    on: string;
}

/********* CONSTANTS *********/
export const EMPTY_STRING: string = "λ";
