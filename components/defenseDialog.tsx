'use client'

import { Box, Button, Dialog, Paper, Typography } from "@mui/material"
import { defensesForNode } from "@/lib/defenses"
import { NODE_CATALOG, NodeType } from "@/lib/nodeCatalog"

type DefenseDialogProps = {
    open: boolean,
    // last selected node type, kept while closed so the content doesn't blank out mid-animation
    nodeType: NodeType,
    points: number,
    onClose: () => void
}

export default function DefenseDialog({ open, nodeType, points, onClose }: DefenseDialogProps) {
    const info = NODE_CATALOG[nodeType]
    const defenses = defensesForNode(nodeType)

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            slotProps={{
                backdrop: { sx: { backdropFilter: "blur(4px)", backgroundColor: "rgba(10, 12, 16, 0.5)" } },
                paper: {
                    variant: "outlined",
                    sx: { p: 4, gap: 3, borderTop: `3px solid ${info.color}` },
                },
            }}>
            {/* Header */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                <Typography variant="h5" component="h2" sx={{ flex: 1 }}>
                    {info.label} Defenses
                </Typography>
                <Typography sx={{ fontSize: 18, color: "text.secondary" }}>
                    Points: <Box component="span" sx={{ color: "text.primary" }}>{points}</Box>
                </Typography>
                <Button variant="outlined" onClick={onClose} aria-label="Close" sx={{ minWidth: 0, width: 44, height: 44, minHeight: 0, fontSize: 20 }}>
                    X
                </Button>
            </Box>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {defenses.map(defense => (
                    <Paper key={defense.id} variant="outlined" sx={{ p: 2.25, display: "flex", alignItems: "center", gap: 2.5 }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontSize: 18 }}>{defense.name}</Typography>
                            <Typography sx={{ color: "text.secondary", fontSize: 15 }}>{defense.description}</Typography>
                        </Box>
                        <Typography sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>{defense.cost} pts</Typography>
                        <Button variant="contained" sx={{ minHeight: 0, height: 36, width: 88, fontSize: 16 }}>
                            Add
                        </Button>
                    </Paper>
                ))}
            </Box>
        </Dialog>
    )
}
