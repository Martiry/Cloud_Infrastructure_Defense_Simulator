import { NodeType } from "./nodeCatalog"

export type Defense = {
    id: string,
    name: string,
    description: string,
    node: NodeType,
    cost: number,
    repairCost: number
}

const placeholder = (node: NodeType, n: number, cost: number): Defense => ({
    id: `${node}-placeholder-${n}`,
    name: `Placeholder Defense ${n}`,
    description: "Defense description placeholder.",
    node,
    cost,
    repairCost: 2,
})

// Placeholder catalog until defenses (MITRE ATT&CK mitigations) are loaded from Supabase
export const DEFENSES: Defense[] = [
    { id: "filter-network-traffic", name: "Filter Network Traffic", description: "Defense description placeholder.", node: "edge", cost: 4, repairCost: 2 },
    placeholder("edge", 2, 3),
    placeholder("edge", 3, 5),

    { id: "multi-factor-authentication", name: "Multi-factor Authentication", description: "Defense description placeholder.", node: "iam", cost: 6, repairCost: 2 },
    placeholder("iam", 2, 4),
    placeholder("iam", 3, 5),

    { id: "exploit-protection", name: "Exploit Protection", description: "Defense description placeholder.", node: "apiGateway", cost: 5, repairCost: 2 },
    placeholder("apiGateway", 2, 3),
    placeholder("apiGateway", 3, 4),

    placeholder("compute", 1, 4),
    placeholder("compute", 2, 5),
    placeholder("compute", 3, 3),

    { id: "audit", name: "Audit", description: "Defense description placeholder.", node: "logging", cost: 3, repairCost: 2 },
    placeholder("logging", 2, 4),

    placeholder("database", 1, 5),
    placeholder("database", 2, 4),
    placeholder("database", 3, 6),

    placeholder("storage", 1, 4),
    placeholder("storage", 2, 5),
    placeholder("storage", 3, 3),
]

export const defensesForNode = (node: NodeType) => DEFENSES.filter(defense => defense.node === node)

export const RESTORE_HEALTH_AMOUNT = 5
export const RESTORE_HEALTH_COST = 5
