import { NodeType } from "./nodeCatalog"

// Board is laid out on a fixed design canvas
export const BOARD_WIDTH = 1426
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
    { id: "iam", type: "iam", x: 370, y: 259, width: 362, height: 106 },
    { id: "edge", type: "edge", x: 34, y: 439, width: 278, height: 104 },
    { id: "apiGateway", type: "apiGateway", x: 370, y: 439, width: 292, height: 104 },
    { id: "compute", type: "compute", x: 720, y: 439, width: 278, height: 104 },
    { id: "logging", type: "logging", x: 370, y: 589, width: 292, height: 106 },
    { id: "database", type: "database", x: 1056, y: 369, width: 278, height: 98 },
    { id: "storage", type: "storage", x: 1056, y: 579, width: 278, height: 98 },
]

// Connector [x, y] points on the design canvas
// Solid = traffic path between services, dashed = log forwarding into Logging
export const SOLID_LINKS: [number, number][][] = [
    [[312, 491], [370, 491]],                           // Edge -> API Gateway
    [[662, 491], [720, 491]],                           // API Gateway -> Compute
    [[516, 365], [516, 439]],                           // IAM -> API Gateway
    [[732, 312], [860, 312], [860, 439]],               // IAM -> Compute
    [[732, 289], [1364, 289], [1364, 628], [1334, 628]], // IAM -> Storage
    [[998, 491], [1028, 491]],                          // Compute -> data tier
    [[1056, 419], [1028, 419], [1028, 628], [1056, 628]], // Database / Storage branch
]

export const DASHED_LINKS: [number, number][][] = [
    [[174, 543], [174, 655], [370, 655]],                    
    [[370, 313], [344, 313], [344, 622], [370, 622]],        
    [[516, 543], [516, 589]],                                
    [[860, 543], [860, 672], [662, 672]],                    
    [[1196, 677], [1196, 688], [662, 688]],                  
    [[1334, 419], [1350, 419], [1350, 714], [516, 714], [516, 695]]
]
