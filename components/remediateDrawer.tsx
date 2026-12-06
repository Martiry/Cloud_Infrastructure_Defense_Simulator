'use client'

import { Box, Button, Drawer, LinearProgress, Paper, Typography } from "@mui/material"
import { Defense, RESTORE_HEALTH_AMOUNT, RESTORE_HEALTH_COST } from "@/lib/defenses"
import { NODE_CATALOG, NodeTypeInfo, OwnedCounts } from "@/lib/nodeCatalog"

type RemediateDrawerProps = {
    open: boolean,
    onClose: () => void,
    points: number,
    netHealth: number,
    maxNetHealth: number,
    owned: OwnedCounts,
    // defenses currently placed on the board
    placedDefenses: Defense[]
}

const smallButton = { minHeight: 0, height: 34, fontSize: 16 }

function SectionHeading({ children }: { children: string }) {
    return (
        <Typography variant="h6" component="h3" sx={{ fontSize: 24, fontWeight: 400, mb: 2 }}>
            {children}
        </Typography>
    )
}

function BuyNodeCard({ info, owned }: { info: NodeTypeInfo, owned: number }) {
    return (
        <Paper
            variant="outlined"
            sx={{ p: 2.25, borderTop: `3px solid ${info.color}`, display: "flex", flexDirection: "column", gap: 1.25 }}>
            <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1 }}>
                <Typography sx={{ fontSize: 19 }}>{info.label}</Typography>
                <Typography sx={{ fontSize: 15, color: "text.secondary" }}>
                    Owned: <Box component="span" sx={{ color: "text.primary" }}>{owned}</Box>
                </Typography>
            </Box>
            <Typography sx={{ color: "text.secondary", fontSize: 15, flex: 1 }}>{info.description}</Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography sx={{ color: "text.secondary", fontSize: 15 }}>{info.cost} pts</Typography>
                <Box sx={{ flex: 1, bgcolor: "#252c37", borderRadius: 0.5, px: 1, py: 0.25, fontSize: 15, whiteSpace: "nowrap" }}>
                    {info.healthBonus > 0 ? `+${info.healthBonus} Max Health` : "No health bonus"}
                </Box>
                <Button variant="contained" sx={{ ...smallButton, width: 76 }}>Buy</Button>
            </Box>
        </Paper>
    )
}

export default function RemediateDrawer({ open, onClose, points, netHealth, maxNetHealth, owned, placedDefenses }: RemediateDrawerProps) {
    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            slotProps={{
                backdrop: { sx: { backdropFilter: "blur(4px)", backgroundColor: "rgba(10, 12, 16, 0.5)" } },
                paper: {
                    sx: {
                        width: "min(1080px, 100vw)",
                        borderLeft: 1,
                        borderColor: "divider",
                        px: 5,
                        py: 2.25,
                        display: "flex",
                        flexDirection: "column",
                        gap: 4.5,
                    },
                },
            }}>
            {/* Header */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 5 }}>
                <Typography variant="h4" component="h2" sx={{ flex: 1, fontWeight: 400 }}>
                    Remediate
                </Typography>
                <Typography sx={{ fontSize: 20, color: "text.secondary" }}>
                    Points: <Box component="span" sx={{ color: "text.primary" }}>{points}</Box>
                </Typography>
                <Button variant="outlined" onClick={onClose} aria-label="Close" sx={{ minWidth: 0, width: 48, height: 48, minHeight: 0, fontSize: 22 }}>
                    X
                </Button>
            </Box>

            {/* Buy Nodes: copies act as backup lives for a node's defenses (see redundancy rules in nodeCatalog) */}
            <Box>
                <SectionHeading>Buy Nodes</SectionHeading>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2.5 }}>
                    {Object.values(NODE_CATALOG).map(info => (
                        <BuyNodeCard key={info.type} info={info} owned={owned[info.type]} />
                    ))}
                </Box>
            </Box>

            {/* Repair Defenses */}
            <Box>
                <SectionHeading>Repair Defenses</SectionHeading>
                {placedDefenses.length === 0 && (
                    <Typography sx={{ color: "text.secondary" }}>No defenses placed yet.</Typography>
                )}
                {placedDefenses.map(defense => (
                    <Box
                        key={defense.id}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            py: 0.5,
                            borderBottom: 1,
                            borderColor: "divider",
                        }}>
                        <Typography sx={{ flex: 1, fontSize: 18 }}>{defense.name}</Typography>
                        <Typography sx={{ color: "text.secondary" }}>{defense.repairCost} pts</Typography>
                        <Button variant="outlined" sx={{ ...smallButton, width: 144 }}>Repair</Button>
                    </Box>
                ))}
            </Box>

            {/* Restore Network Health */}
            <Paper variant="outlined" sx={{ p: 3, display: "flex", alignItems: "center", gap: 3 }}>
                <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: 20, mb: 2 }}>Restore Network Health</Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2.5 }}>
                        <LinearProgress
                            variant="determinate"
                            value={(netHealth / maxNetHealth) * 100}
                            sx={{
                                flex: 1,
                                maxWidth: 500,
                                height: 12,
                                borderRadius: 6,
                                bgcolor: "#252c37",
                                "& .MuiLinearProgress-bar": { bgcolor: "#6fa86a", borderRadius: 6 },
                            }}
                        />
                        <Typography sx={{ fontSize: 18 }}>{netHealth}/{maxNetHealth}</Typography>
                    </Box>
                </Box>
                <Button variant="outlined" sx={{ width: 272, minHeight: 52, fontSize: 18 }}>
                    +{RESTORE_HEALTH_AMOUNT} Health – {RESTORE_HEALTH_COST} pts
                </Button>
            </Paper>
        </Drawer>
    )
}
