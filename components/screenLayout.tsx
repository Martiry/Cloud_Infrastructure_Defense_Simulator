'use client'

import { ReactNode } from "react"
import Link from "next/link"
import { Box, Button, Paper, Typography } from "@mui/material"

type ScreenLayoutProps = {
    title: string,
    showBack?: boolean,
    width?: number,
    disablePadding?: boolean,
    children: ReactNode
}

// Centered title above a bordered card
export default function ScreenLayout({ title, showBack = true, width = 460, disablePadding = false, children }: ScreenLayoutProps) {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                pt: { xs: 6, sm: 10 },
                pb: 6,
                px: 2,
            }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 400, mb: 6 }}>
                {title}
            </Typography>
            <Box sx={{ width: "100%", maxWidth: width }}>
                <Paper
                    variant="outlined"
                    sx={{
                        p: disablePadding ? 0 : 3.5,
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2.5,
                    }}>
                    {children}
                </Paper>
                {showBack && (
                    <Button variant="outlined" component={Link} href="/" sx={{ mt: 4, width: 160, minHeight: 56 }}>
                        Back
                    </Button>
                )}
            </Box>
        </Box>
    )
}
