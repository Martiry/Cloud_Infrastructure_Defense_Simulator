export type NodeType = "edge" | "iam" | "apiGateway" | "compute" | "logging" | "database" | "storage"

export type NodeTypeInfo = {
    type: NodeType,
    label: string,
    color: string,
    description: string,
    cost: number,
    healthBonus: number
}

const NODE_COST = 10
const NODE_HEALTH_BONUS = 5

// Every node type on the board
export const NODE_CATALOG: Record<NodeType, NodeTypeInfo> = {
    edge: { type: "edge", label: "Edge", color: "#6b84b0", description: "Node description placeholder.", cost: 6, healthBonus: 0 },
    iam: { type: "iam", label: "IAM", color: "#c27a8e", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    apiGateway: { type: "apiGateway", label: "API Gateway", color: "#4fa392", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    compute: { type: "compute", label: "Compute", color: "#8a7bc0", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    logging: { type: "logging", label: "Logging", color: "#8b939e", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    database: { type: "database", label: "Database", color: "#c79a4e", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
    storage: { type: "storage", label: "Storage", color: "#7aa361", description: "Node description placeholder.", cost: NODE_COST, healthBonus: NODE_HEALTH_BONUS },
}

export const BASE_NET_HEALTH = 20

export type OwnedCounts = Record<NodeType, number>

export const DEFAULT_OWNED: OwnedCounts = {
    edge: 1, iam: 1, apiGateway: 1, compute: 1, logging: 1, database: 1, storage: 1,
}
