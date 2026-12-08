'use client'

import { useState } from "react"
import { Box, Button, Dialog, TextField, Typography } from "@mui/material"
import { formatTime, NAME_LENGTH, sanitizeName } from "@/lib/leaderboard"
import { api } from "@/lib/api"
import { LabelValue } from "./ui"

type GameOverDialogProps = {
    open: boolean,
    wave: number,
    timeSeconds: number,
    // leave the page: "/leaderboard" after submitting, "/" after skipping
    onLeave: (path: string) => void
}

// Shown when network health hits zero: records 3-letter initials for the leaderboard
export default function GameOverDialog({ open, wave, timeSeconds, onLeave }: GameOverDialogProps) {
    const [name, setName] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const submit = async () => {
        setSubmitting(true)
        setError(null)
        try {
            await api("leaderboard", { body: { name } })
            onLeave("/leaderboard")
        } catch (err) {
            // e.g. this run is already on the leaderboard
            setError(err instanceof Error ? err.message : "Something went wrong")
            setSubmitting(false)
        }
    }

    return (
        <Dialog
            open={open}
            maxWidth="sm"
            fullWidth
            slotProps={{
                paper: { variant: "outlined", sx: { p: 4.5, gap: 2 } },
                // start the next game over blank
                transition: {
                    onExited: () => {
                        setName("")
                        setSubmitting(false)
                        setError(null)
                    },
                },
            }}>
            <Typography variant="h5" component="h2" sx={{ mb: 1 }}>Game Over</Typography>
            <LabelValue label="Waves completed" value={wave} sx={{ fontSize: 18 }} />
            <LabelValue label="Time played" value={formatTime(timeSeconds)} sx={{ fontSize: 18 }} />

            <Box
                component="form"
                onSubmit={e => {
                    e.preventDefault()
                    if (name.length === NAME_LENGTH && !submitting) submit()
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
                {error && <Typography sx={{ color: "error.main" }}>{error}</Typography>}
                <Button type="submit" variant="contained" disabled={submitting || name.length !== NAME_LENGTH}>
                    Submit to Leaderboard
                </Button>
                <Button variant="outlined" onClick={() => onLeave("/")}>Skip</Button>
            </Box>
        </Dialog>
    )
}
