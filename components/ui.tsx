'use client'

import { ReactNode } from "react"
import { Box, Button, Typography, TypographyProps } from "@mui/material"
import { DEFENSE_MAX_HEALTH } from "@/lib/catalog"

// "Label: value" with the value highlighted
export function LabelValue({ label, value, sx }: { label: string, value: ReactNode, sx?: TypographyProps["sx"] }) {
    return (
        <Typography sx={{ color: "text.secondary", ...sx }}>
            {label}: <Box component="span" sx={{ color: "text.primary" }}>{value}</Box>
        </Typography>
    )
}

// "health/max", orange once damaged
export function Health({ health }: { health: number }) {
    return (
        <Box component="span" sx={{ color: health < DEFENSE_MAX_HEALTH ? "error.main" : "text.secondary", whiteSpace: "nowrap" }}>
            {health}/{DEFENSE_MAX_HEALTH}
        </Box>
    )
}

export function CloseButton({ onClick }: { onClick: () => void }) {
    return (
        <Button variant="outlined" onClick={onClick} aria-label="Close" sx={{ minWidth: 0, width: 46, height: 46, minHeight: 0, fontSize: 21 }}>
            X
        </Button>
    )
}
