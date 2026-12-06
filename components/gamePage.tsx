'use client'

import { useLayoutEffect, useState } from "react"
import Link from "next/link"
import { Box, Button, Paper, Typography } from "@mui/material"
import NetworkNode from "./networkNode"
import NetworkLinks from "./networkLinks"
import RemediateDrawer from "./remediateDrawer"
import DefenseDialog from "./defenseDialog"
import { BOARD_HEIGHT, BOARD_WIDTH, NETWORK_NODES } from "@/lib/networkLayout"
import { Defense } from "@/lib/defenses"
import { BASE_NET_HEALTH, DEFAULT_OWNED, NodeType } from "@/lib/nodeCatalog"

// Placeholder values until game state comes from the API
const netHealth = 20
const maxNetHealth = BASE_NET_HEALTH
const owned = DEFAULT_OWNED
const placedDefenses: Defense[] = []
const defHealth = 20
const points = 15
const wave = 1

function StatLine({ label, value }: { label: string, value: number }) {
    return (
        <Typography sx={{ fontSize: 18, color: "text.secondary" }}>
            {label}: <Box component="span" sx={{ color: "text.primary" }}>{value}</Box>
        </Typography>
    )
}

function useBoardScale() {
    const [scale, setScale] = useState<number | null>(null)

    useLayoutEffect(() => {
        const update = () => setScale(Math.min(window.innerWidth / BOARD_WIDTH, window.innerHeight / BOARD_HEIGHT))
        update()
        window.addEventListener("resize", update)
        return () => window.removeEventListener("resize", update)
    }, [])

    return scale
}

export default function GamePage() {
    const scale = useBoardScale()
    const [remediateOpen, setRemediateOpen] = useState(false)
    const [defenseOpen, setDefenseOpen] = useState(false)
    const [defenseNodeType, setDefenseNodeType] = useState<NodeType>("edge")

    const openDefenses = (type: NodeType) => {
        setDefenseNodeType(type)
        setDefenseOpen(true)
    }

    return (
        <Box
            sx={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
            }}>
            <Box
                sx={{
                    position: "relative",
                    width: BOARD_WIDTH,
                    height: BOARD_HEIGHT,
                    flexShrink: 0,
                    transform: `scale(${scale ?? 1})`,
                    visibility: scale === null ? "hidden" : "visible",
                }}>
                <NetworkLinks />

                <Button
                    variant="outlined"
                    component={Link}
                    href="/"
                    sx={{ position: "absolute", left: 34, top: 28, width: 120, height: 44, minHeight: 0, fontSize: 16 }}>
                    Back
                </Button>

                {/* Stats */}
                <Paper
                    variant="outlined"
                    sx={{
                        position: "absolute",
                        left: 34,
                        top: 91,
                        width: 278,
                        height: 154,
                        px: 3,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        gap: 1.25,
                    }}>
                    <StatLine label="Net Health" value={netHealth} />
                    <StatLine label="Def Health" value={defHealth} />
                    <StatLine label="Points" value={points} />
                </Paper>

                {/* Incoming attack (blank until a wave is queued) */}
                <Paper
                    variant="outlined"
                    sx={{
                        position: "absolute",
                        left: 1002,
                        top: 91,
                        width: 374,
                        height: 80,
                        borderColor: "#d9775a",
                    }}
                />

                {NETWORK_NODES.map(node => (
                    <NetworkNode key={node.id} node={node} owned={owned[node.type]} onAddDefense={() => openDefenses(node.type)} />
                ))}

                <Button
                    variant="outlined"
                    onClick={() => setRemediateOpen(true)}
                    sx={{ position: "absolute", left: 34, top: 757, width: 222, height: 62 }}>
                    Remediate
                </Button>

                <Typography
                    sx={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: 772,
                        textAlign: "center",
                        fontSize: 24,
                        color: "text.secondary",
                    }}>
                    Wave {wave}
                </Typography>

                <Button
                    variant="contained"
                    sx={{
                        position: "absolute",
                        left: 1237,
                        top: 757,
                        width: 180,
                        height: 70,
                        borderRadius: "50%",
                        fontSize: 24,
                        backgroundColor: "#c9694c",
                        color: "#fbeee9",
                        "&:hover": { backgroundColor: "#b45a3f" },
                    }}>
                    Run
                </Button>
            </Box>

            <RemediateDrawer
                open={remediateOpen}
                onClose={() => setRemediateOpen(false)}
                points={points}
                netHealth={netHealth}
                maxNetHealth={maxNetHealth}
                owned={owned}
                placedDefenses={placedDefenses}
            />

            <DefenseDialog
                open={defenseOpen}
                nodeType={defenseNodeType}
                points={points}
                onClose={() => setDefenseOpen(false)}
            />
        </Box>
    )
}
