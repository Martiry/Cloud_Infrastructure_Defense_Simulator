'use client'

import { useState } from "react"
import { Box, Button, Dialog, Link, Paper, Typography } from "@mui/material"
import { DEFENSE_SLOTS, NODE_CATALOG, NodeType, defensesForNode } from "@/lib/catalog"
import type { Action } from "@/lib/api"
import type { BrowserRun } from "@/lib/server"
import { CloseButton, Health, LabelValue } from "./ui"

const LONG_DESCRIPTION = 140

type DefenseDialogProps = {
    open: boolean,
    node: NodeType,
    run: BrowserRun,
    // MITRE description per mitigation ID
    descriptions: Record<string, string>,
    busy: boolean,
    onAction: (action: Action) => void,
    onClose: () => void
}

export default function DefenseDialog({ open, node, run, descriptions, busy, onAction, onClose }: DefenseDialogProps) {
    const [expanded, setExpanded] = useState<string | null>(null)
    const info = NODE_CATALOG[node]
    const placed = run.defenses.filter(d => d.node === node)

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            slotProps={{ paper: { variant: "outlined", sx: { p: 4, gap: 3, borderTop: `3px solid ${info.color}` } } }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                <Typography variant="h5" component="h2" sx={{ flex: 1 }}>{info.label} Defenses</Typography>
                <LabelValue label="Points" value={run.points} sx={{ fontSize: 18 }} />
                <CloseButton onClick={onClose} />
            </Box>

            <Typography sx={{ color: "text.secondary", fontSize: 15, mt: -1.5 }}>
                Slots used: {placed.length}/{DEFENSE_SLOTS}
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {defensesForNode(node).map(defense => {
                    const current = placed.find(d => d.mitigationId === defense.id)
                    return (
                        <Paper key={defense.id} variant="outlined" sx={{ p: 2.25, display: "flex", alignItems: "center", gap: 2.5 }}>
                            <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontSize: 18 }}>{defense.name}</Typography>
                                <Typography
                                    sx={{
                                        color: "text.secondary",
                                        fontSize: 15,
                                        display: "-webkit-box",
                                        WebkitLineClamp: expanded === defense.id ? "unset" : 3,
                                        WebkitBoxOrient: "vertical",
                                        overflow: "hidden",
                                    }}>
                                    {descriptions[defense.id]}
                                </Typography>
                                {(descriptions[defense.id]?.length ?? 0) > LONG_DESCRIPTION && (
                                    <Link
                                        component="button"
                                        underline="hover"
                                        onClick={() => setExpanded(expanded === defense.id ? null : defense.id)}
                                        sx={{ fontSize: 14, mt: 0.5 }}>
                                        {expanded === defense.id ? "Show less" : "Read more..."}
                                    </Link>
                                )}
                            </Box>
                            {current ? <Health health={current.health} /> : (
                                <Typography sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>{defense.cost} pts</Typography>
                            )}
                            <Button
                                size="small"
                                variant={current ? "outlined" : "contained"}
                                disabled={busy || (!current && (placed.length >= DEFENSE_SLOTS || defense.cost > run.points))}
                                onClick={() => onAction({ type: current ? "removeDefense" : "placeDefense", node, mitigationId: defense.id })}
                                sx={{ width: 88 }}>
                                {current ? "Remove" : "Add"}
                            </Button>
                        </Paper>
                    )
                })}
            </Box>
        </Dialog>
    )
}
