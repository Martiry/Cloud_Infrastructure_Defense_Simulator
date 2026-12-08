import { NodeType } from "./catalog"

// Board is laid out on a fixed design canvas
export const BOARD_WIDTH = 1650
export const BOARD_HEIGHT = 862

export type NetworkNodeLayout = {
    id: string,
    type: NodeType,
    x: number,
    y: number,
    width: number,
    height: number
}

export const NETWORK_NODES: NetworkNodeLayout[] = [
    { id: "iam", type: "iam", x: 422, y: 255, width: 412, height: 116 },
    { id: "edge", type: "edge", x: 34, y: 437, width: 318, height: 114 },
    { id: "api_gateway", type: "api_gateway", x: 422, y: 437, width: 332, height: 114 },
    { id: "compute", type: "compute", x: 824, y: 437, width: 318, height: 114 },
    { id: "logging", type: "logging", x: 422, y: 601, width: 332, height: 116 },
    { id: "database", type: "database", x: 1212, y: 365, width: 318, height: 108 },
    { id: "storage", type: "storage", x: 1212, y: 583, width: 318, height: 108 },
]

// Connector [x, y] points on the design canvas
// Solid = traffic path between services, dashed = log forwarding into Logging
export const SOLID_LINKS: [number, number][][] = [
    [[352, 494], [422, 494]],                             // Edge -> API Gateway
    [[754, 494], [824, 494]],                             // API Gateway -> Compute
    [[588, 371], [588, 437]],                             // IAM -> API Gateway
    [[834, 313], [983, 313], [983, 437]],                 // IAM -> Compute
    [[834, 285], [1560, 285], [1560, 637], [1530, 637]],  // IAM -> Storage
    [[1142, 494], [1177, 494]],                           // Compute -> data tier
    [[1212, 419], [1177, 419], [1177, 637], [1212, 637]], // Database / Storage branch
]

export const DASHED_LINKS: [number, number][][] = [
    [[193, 551], [193, 676], [422, 676]],
    [[422, 313], [392, 313], [392, 638], [422, 638]],
    [[588, 551], [588, 601]],
    [[983, 551], [983, 687], [754, 687]],
    [[1371, 691], [1371, 705], [754, 705]],
    [[1530, 419], [1545, 419], [1545, 736], [588, 736], [588, 717]]
]
