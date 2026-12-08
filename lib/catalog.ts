export type NodeType = "edge" | "iam" | "api_gateway" | "compute" | "logging" | "database" | "storage"

export type NodeTypeInfo = {
    type: NodeType,
    label: string,
    color: string,
    description: string,
    cost: number,
    healthBonus: number
}

const NODE_COST = 7
const NODE_HEALTH_BONUS = 5

// Every node type on the board
export const NODE_CATALOG: Record<NodeType, NodeTypeInfo> = {
    edge: { type: "edge", label: "Edge", color: "#6b84b0", description: "Node description placeholder.", cost: 5, healthBonus: 0 },
    iam: { type: "iam", label: "IAM", color: "#c27a8e", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    api_gateway: { type: "api_gateway", label: "API Gateway", color: "#4fa392", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    compute: { type: "compute", label: "Compute", color: "#8a7bc0", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    logging: { type: "logging", label: "Logging", color: "#8b939e", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    database: { type: "database", label: "Database", color: "#c79a4e", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    storage: { type: "storage", label: "Storage", color: "#7aa361", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
}

export const isNodeType = (value: unknown): value is NodeType =>
    typeof value === "string" && value in NODE_CATALOG

export const DEFENSE_MAX_HEALTH = 10
export const DEFENSE_SLOTS = 2
export const REPAIR_COST = 2
export const RESTORE_HEALTH_AMOUNT = 5
export const RESTORE_HEALTH_COST = 5

// coverage = number of IaaS techniques MITRE ATT&CK v20.1 links the mitigation to ("mitigates" relationships)
const MITIGATIONS: Record<string, { name: string, coverage: number }> = {
    M1037: { name: "Filter Network Traffic", coverage: 13 },
    M1030: { name: "Network Segmentation", coverage: 10 },
    M1031: { name: "Network Intrusion Prevention", coverage: 4 },
    M1050: { name: "Exploit Protection", coverage: 2 },
    M1035: { name: "Limit Access to Resource Over Network", coverage: 4 },
    M1013: { name: "Application Developer Guidance", coverage: 3 },
    M1042: { name: "Disable or Remove Feature or Program", coverage: 9 },
    M1051: { name: "Update Software", coverage: 7 },
    M1038: { name: "Execution Prevention", coverage: 6 },
    M1018: { name: "User Account Management", coverage: 48 },
    M1032: { name: "Multi-factor Authentication", coverage: 23 },
    M1026: { name: "Privileged Account Management", coverage: 23 },
    M1022: { name: "Restrict File and Directory Permissions", coverage: 10 },
    M1041: { name: "Encrypt Sensitive Information", coverage: 8 },
    M1057: { name: "Data Loss Prevention", coverage: 3 },
    M1053: { name: "Data Backup", coverage: 6 },
    M1047: { name: "Audit", coverage: 29 },
    M1054: { name: "Software Configuration", coverage: 9 },
}

// Each node's 3 defenses (MITRE mitigation IDs); matches STIX/attack_cloud.py
export const NODE_DEFENSES: Record<NodeType, string[]> = {
    edge: ["M1037", "M1030", "M1031"],
    api_gateway: ["M1050", "M1035", "M1013"],
    compute: ["M1042", "M1051", "M1038"],
    iam: ["M1018", "M1032", "M1026"],
    storage: ["M1022", "M1041", "M1057"],
    database: ["M1053", "M1026", "M1041"],
    logging: ["M1047", "M1054", "M1022"],
}

export const defenseName = (mitigationId: string) => MITIGATIONS[mitigationId].name

// Cost scales with how much of the IaaS matrix the mitigation covers
export const defenseCost = (mitigationId: string) => 3 + Math.floor(MITIGATIONS[mitigationId].coverage / 10)

export const defensesForNode = (node: NodeType) => NODE_DEFENSES[node].map(id => ({ id, name: defenseName(id), cost: defenseCost(id) }))
