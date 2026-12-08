'use client'

import { Box, Button, Drawer, LinearProgress, Paper, Typography } from "@mui/material"
import { DEFENSE_MAX_HEALTH, NODE_CATALOG, REPAIR_COST, RESTORE_HEALTH_AMOUNT, RESTORE_HEALTH_COST } from "@/lib/catalog"
import type { Action } from "@/lib/api"
import type { ClientRun } from "@/lib/server"
import { CloseButton, Health, LabelValue } from "./ui"

type RemediateDrawerProps = {
    open: boolean,
    run: ClientRun,
    // a request is in flight (or the run ended); buttons are disabled
    busy: boolean,
    onAction: (action: Action) => void,
    onClose: () => void
}

function SectionHeading({ children }: { children: string }) {
    return (
        <Typography variant="h6" component="h3" sx={{ fontSize: 24, fontWeight: 400, mb: 2 }}>
            {children}
        </Typography>
    )
}

export default function RemediateDrawer({ open, run, busy, onAction, onClose }: RemediateDrawerProps) {
    const { points, netHealth, maxNetHealth } = run

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            slotProps={{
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
            <Box sx={{ display: "flex", alignItems: "center", gap: 5 }}>
                <Typography variant="h4" component="h2" sx={{ flex: 1, fontWeight: 400 }}>Remediate</Typography>
                <LabelValue label="Points" value={points} sx={{ fontSize: 20 }} />
                <CloseButton onClick={onClose} />
            </Box>

            {/* Node copies: instant-failover backups for a node's defenses */}
            <Box>
                <SectionHeading>Buy Nodes</SectionHeading>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2.5 }}>
                    {Object.values(NODE_CATALOG).map(info => (
                        <Paper
                            key={info.type}
                            variant="outlined"
                            sx={{ p: 2.25, borderTop: `3px solid ${info.color}`, display: "flex", flexDirection: "column", gap: 1.25, fontSize: 15 }}>
                            <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1 }}>
                                <Typography sx={{ fontSize: 19 }}>{info.label}</Typography>
                                <LabelValue label="Owned" value={run.nodes[info.type].owned} sx={{ fontSize: "inherit" }} />
                            </Box>
                            <Typography sx={{ color: "text.secondary", fontSize: "inherit", flex: 1 }}>{info.description}</Typography>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                <Typography sx={{ color: "text.secondary", fontSize: "inherit" }}>{info.cost} pts</Typography>
                                <Box sx={{ flex: 1, bgcolor: "#252c37", borderRadius: 0.5, px: 1, py: 0.25, whiteSpace: "nowrap" }}>
                                    {info.healthBonus > 0 ? `+${info.healthBonus} Max Health` : "No health bonus"}
                                </Box>
                                <Button
                                    size="small"
                                    variant="contained"
                                    disabled={busy || info.cost > points}
                                    onClick={() => onAction({ type: "buyNode", node: info.type })}
                                    sx={{ width: 76 }}>
                                    Buy
                                </Button>
                            </Box>
                        </Paper>
                    ))}
                </Box>
            </Box>

            <Box>
                <SectionHeading>Repair Defenses</SectionHeading>
                {run.defenses.length === 0 && <Typography sx={{ color: "text.secondary" }}>No defenses placed yet.</Typography>}
                {run.defenses.map(defense => (
                    <Box
                        key={`${defense.node}-${defense.mitigationId}`}
                        sx={{ display: "flex", alignItems: "center", gap: 4, py: 0.5, borderBottom: 1, borderColor: "divider" }}>
                        <Typography sx={{ flex: 1, fontSize: 18 }}>
                            {defense.name}
                            <Box component="span" sx={{ color: "text.secondary", fontSize: 15, ml: 1.5 }}>{NODE_CATALOG[defense.node].label}</Box>
                        </Typography>
                        <Health health={defense.health} />
                        <Typography sx={{ color: "text.secondary" }}>{REPAIR_COST} pts</Typography>
                        <Button
                            size="small"
                            variant="outlined"
                            disabled={busy || defense.health >= DEFENSE_MAX_HEALTH || REPAIR_COST > points}
                            onClick={() => onAction({ type: "repairDefense", node: defense.node, mitigationId: defense.mitigationId })}
                            sx={{ width: 144 }}>
                            Repair
                        </Button>
                    </Box>
                ))}
            </Box>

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
                                "& .MuiLinearProgress-bar": { bgcolor: "success.main", borderRadius: 6 },
                            }}
                        />
                        <Typography sx={{ fontSize: 18 }}>{netHealth}/{maxNetHealth}</Typography>
                    </Box>
                </Box>
                <Button
                    variant="outlined"
                    disabled={busy || netHealth >= maxNetHealth || RESTORE_HEALTH_COST > points}
                    onClick={() => onAction({ type: "restoreHealth" })}
                    sx={{ width: 272, minHeight: 52, fontSize: 18 }}>
                    +{RESTORE_HEALTH_AMOUNT} Health – {RESTORE_HEALTH_COST} pts
                </Button>
            </Paper>
        </Drawer>
    )
}
