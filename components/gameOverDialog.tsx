'use client'

import { useState } from "react"
import { Box, Button, Dialog, TextField, Typography } from "@mui/material"
import { formatTime, NAME_LENGTH, sanitizeName } from "@/lib/leaderboard"

type GameOverDialogProps = {
    open: boolean,
    wave: number,
    timeSeconds: number,
    onSubmit: (name: string) => void,
    onSkip: () => void
}

function DetailLine({ label, value }: { label: string, value: string | number }) {
    return (
        <Typography sx={{ fontSize: 18, color: "text.secondary" }}>
            {label}: <Box component="span" sx={{ color: "text.primary" }}>{value}</Box>
        </Typography>
    )
}

// Shown when network health hits zero: records 3-letter initials for the leaderboard
export default function GameOverDialog({ open, wave, timeSeconds, onSubmit, onSkip }: GameOverDialogProps) {
    const [name, setName] = useState("")

    return (
        <Dialog
            open={open}
            maxWidth="sm"
            fullWidth
            slotProps={{ paper: { variant: "outlined", sx: { p: 4.5, gap: 2 } } }}>
            <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                Game Over
            </Typography>
            <DetailLine label="Wave reached" value={wave} />
            <DetailLine label="Time played" value={formatTime(timeSeconds)} />

            <Box
                component="form"
                onSubmit={e => {
                    e.preventDefault()
                    if (name.length === NAME_LENGTH) onSubmit(name)
                }}
                sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
                <TextField
                    label="Enter your initials"
                    value={name}
                    onChange={e => setName(sanitizeName(e.target.value))}
                    autoFocus
                    autoComplete="off"
                    slotProps={{
                        htmlInput: {
                            maxLength: NAME_LENGTH,
                            style: { textTransform: "uppercase", letterSpacing: "0.4em", fontSize: 24 },
                        },
                    }}
                    helperText={`${name.length}/${NAME_LENGTH} letters`}
                />
                <Button type="submit" variant="contained" disabled={name.length !== NAME_LENGTH}>
                    Submit to Leaderboard
                </Button>
                <Button variant="outlined" onClick={onSkip}>
                    Skip
                </Button>
            </Box>
        </Dialog>
    )
}
