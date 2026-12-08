'use client'

import { Box, ButtonBase, Paper, Typography } from "@mui/material"
import { BOARD_HEIGHT, BOARD_WIDTH, DASHED_LINKS, NetworkNodeLayout, SOLID_LINKS } from "@/lib/networkLayout"
import { DEFENSE_SLOTS, NODE_CATALOG } from "@/lib/catalog"
import type { ClientDefense, ClientRun } from "@/lib/server"
import { Health, LabelValue } from "./ui"

// Pieces drawn on the game board's fixed design canvas

const points = (line: [number, number][]) => line.map(([x, y]) => `${x},${y}`).join(" ")

// Connector lines drawn underneath the node cards
export function NetworkLinks() {
    return (
        <svg
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            fill="none"
            strokeWidth={1.5}>
            {SOLID_LINKS.map((line, i) => <polyline key={`s${i}`} points={points(line)} stroke="#5a616b" />)}
            {DASHED_LINKS.map((line, i) => <polyline key={`d${i}`} points={points(line)} stroke="#9aa3ad" strokeDasharray="6 5" />)}
        </svg>
    )
}

type NetworkNodeProps = {
    node: NetworkNodeLayout,
    owned: number,
    defenses: ClientDefense[],
    // an incoming attack hits this node
    targeted: boolean,
    onOpenDefenses: () => void
}

export function NetworkNode({ node, owned, defenses, targeted, onOpenDefenses }: NetworkNodeProps) {
    const { label, color } = NODE_CATALOG[node.type]

    return (
        <Paper
            variant="outlined"
            sx={{
                position: "absolute",
                left: node.x,
                top: node.y,
                width: node.width,
                height: node.height,
                borderTop: `3px solid ${color}`,
                outline: theme => (targeted ? `1px solid ${theme.palette.error.main}` : "none"),
                px: 2,
                py: 1.25,
                display: "flex",
                flexDirection: "column",
                gap: 1,
            }}>
            <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <Typography sx={{ fontSize: 21, lineHeight: 1.2 }}>{label}</Typography>
                <LabelValue label="Owned" value={owned} sx={{ fontSize: 16 }} />
            </Box>
            <ButtonBase
                onClick={onOpenDefenses}
                sx={{
                    flex: 1,
                    minHeight: 0,
                    flexDirection: "column",
                    alignItems: "stretch",
                    justifyContent: "center",
                    px: 1.75,
                    border: "1px dashed #3a424d",
                    borderRadius: 1,
                    color: "text.secondary",
                    fontSize: 16,
                    lineHeight: 1.35,
                    textAlign: "left",
                    "&:hover": { borderColor: "#6b737e", color: "text.primary" },
                }}>
                {defenses.map(defense => (
                    <Box key={defense.mitigationId} sx={{ display: "flex", gap: 1.5, fontSize: 15 }}>
                        <Box component="span" sx={{ flex: 1, minWidth: 0, color: "text.primary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {defense.name}
                        </Box>
                        <Health health={defense.health} />
                    </Box>
                ))}
                {defenses.length < DEFENSE_SLOTS && <span>DEFENSE ++</span>}
            </ButtonBase>
        </Paper>
    )
}

export function IncomingAttacks({ run }: { run: ClientRun }) {
    return (
        <Paper
            variant="outlined"
            sx={{
                position: "absolute",
                left: 1196,
                top: 91,
                width: 380,
                px: 2.25,
                py: 1.5,
                borderColor: "error.main",
                display: "flex",
                flexDirection: "column",
                gap: 0.75,
            }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 15 }}>
                <Typography sx={{ fontSize: "inherit", color: "error.main", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Incoming Attacks
                </Typography>
                {run.intensity > 1 && <Typography sx={{ fontSize: "inherit", color: "text.secondary" }}>Intensity ×{run.intensity}</Typography>}
            </Box>
            {run.incomingAttacks.map(attack => (
                <Box key={attack.id} title={attack.tactic} sx={{ display: "flex", alignItems: "baseline", gap: 1.5 }}>
                    <Typography sx={{ flex: 1, minWidth: 0, fontSize: 16, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {attack.name}
                    </Typography>
                    <Typography sx={{ fontSize: 14, whiteSpace: "nowrap", color: "text.secondary" }}>
                        {attack.targets.map((node, i) => (
                            <span key={node}>
                                {i > 0 && ", "}
                                <Box component="span" sx={{ color: NODE_CATALOG[node].color }}>{NODE_CATALOG[node].label}</Box>
                            </span>
                        ))}
                    </Typography>
                </Box>
            ))}
        </Paper>
    )
}
