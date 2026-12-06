'use client'

import { Box, ButtonBase, Paper, Typography } from "@mui/material"
import { NetworkNodeLayout } from "@/lib/networkLayout"
import { NODE_CATALOG } from "@/lib/nodeCatalog"

type NetworkNodeProps = {
    node: NetworkNodeLayout,
    owned: number,
    onAddDefense: () => void
}

export default function NetworkNode({ node, owned, onAddDefense }: NetworkNodeProps) {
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
                px: 2,
                pt: 1.25,
                pb: 1.25,
                display: "flex",
                flexDirection: "column",
                gap: 1,
            }}>
            <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <Typography sx={{ fontSize: 18, lineHeight: 1.2 }}>
                    {label}
                </Typography>
                <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
                    Owned: <Box component="span" sx={{ color: "text.primary" }}>{owned}</Box>
                </Typography>
            </Box>
            <ButtonBase
                onClick={onAddDefense}
                sx={{
                    flex: 1,
                    justifyContent: "flex-start",
                    px: 1.75,
                    border: 1,
                    borderStyle: "dashed",
                    borderColor: "#3a424d",
                    borderRadius: 1,
                    color: "text.secondary",
                    fontSize: 14,
                    "&:hover": { borderColor: "#6b737e", color: "text.primary" },
                }}>
                DEFENSE ++
            </ButtonBase>
        </Paper>
    )
}
