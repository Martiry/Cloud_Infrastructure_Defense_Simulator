'use client'

import { Typography } from "@mui/material"
import ScreenLayout from "./screenLayout"

export default function Tutorial() {
    return (
        <ScreenLayout title="Tutorial" width={600}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 500 }}>
                How to play
            </Typography>
            {/* Tutorial steps go here */}
            <Typography color="text.secondary">
                Instructions coming soon.
            </Typography>
        </ScreenLayout>
    )
}
