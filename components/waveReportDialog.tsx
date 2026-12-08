'use client'

import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Typography } from "@mui/material"
import { NODE_CATALOG } from "@/lib/catalog"
import type { AttackReport, TargetReport, WaveReport } from "@/lib/engine"

// green when nothing got through, orange otherwise
const damageColor = (damage: number) => (damage === 0 ? "success.main" : "error.main")

type WaveReportDialogProps = {
    open: boolean,
    // last report, kept while closed so the content doesn't blank out mid-animation
    report: WaveReport | null,
    onClose: () => void
}

function targetSummary(target: TargetReport) {
    const absorbed = target.absorbed.map(a => `${a.name} −${a.healthLost}`).join(", ")
    if (target.result === "blocked") return `Blocked by ${absorbed}`
    if (target.result === "partial") return `Partially blocked: ${target.damage} got through (${absorbed})`
    return `Missing defense: ${target.damage} damage`
}

function TargetLine({ target }: { target: TargetReport }) {
    const info = NODE_CATALOG[target.node]
    return (
        <Box sx={{ pl: 1.5, borderLeft: `3px solid ${info.color}`, display: "flex", flexDirection: "column", gap: 0.25 }}>
            <Typography sx={{ fontSize: 16 }}>
                {info.label}:{" "}
                <Box component="span" sx={{ color: damageColor(target.damage) }}>
                    {targetSummary(target)}
                </Box>
            </Typography>
            {target.wouldHaveHelped.length > 0 && (
                <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
                    Would have helped: {target.wouldHaveHelped.map(d => d.name).join(", ")}
                </Typography>
            )}
            {target.backupsUsed > 0 && (
                <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
                    {target.backupsUsed === 1 ? "Backup copy" : `${target.backupsUsed} backup copies`} failed over:{" "}
                    {info.label} defenses restored mid-attack
                </Typography>
            )}
            {target.removed.length > 0 && (
                <Typography sx={{ fontSize: 14, color: "error.main" }}>
                    Removed: {target.removed.map(d => d.name).join(", ")}
                </Typography>
            )}
        </Box>
    )
}

function AttackCard({ attack }: { attack: AttackReport }) {
    return (
        <Paper variant="outlined" sx={{ p: 2.25, display: "flex", flexDirection: "column", gap: 1.25 }}>
            <Box sx={{ display: "flex", alignItems: "baseline", gap: 2 }}>
                <Typography sx={{ fontSize: 19, flex: 1 }}>
                    {attack.name} <Box component="span" sx={{ color: "text.secondary", fontSize: 15 }}>{attack.id}</Box>
                </Typography>
                <Typography sx={{ color: damageColor(attack.damage), whiteSpace: "nowrap" }}>
                    {attack.damage === 0 ? "Blocked" : `−${attack.damage} health`}
                </Typography>
            </Box>
            <Typography sx={{ fontSize: 14, color: "text.secondary" }}>{attack.tactic}</Typography>
            <Typography sx={{ fontSize: 15, color: "text.secondary" }}>{attack.description}</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 0.5 }}>
                {attack.targets.map(target => <TargetLine key={target.node} target={target} />)}
            </Box>
        </Paper>
    )
}

// Shown after each wave: what every attack did to every target node
export default function WaveReportDialog({ open, report, onClose }: WaveReportDialogProps) {
    const blocked = report?.damage === 0
    const removed = report?.attacks.flatMap(a => a.targets.flatMap(t =>
        t.removed.map(d => `${d.name} (${NODE_CATALOG[t.node].label})`))) ?? []

    return (
        <Dialog
            open={open && report !== null}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            scroll="paper"
            slotProps={{ paper: { variant: "outlined" } }}>
            {report && (
                <>
                    <DialogTitle component="div" sx={{ display: "flex", alignItems: "baseline", gap: 3, px: 4, pt: 3.5 }}>
                        <Typography variant="h5" component="h2" sx={{ flex: 1 }}>
                            Wave {report.wave} {blocked ? "Blocked" : "Report"}
                        </Typography>
                        <Typography sx={{ color: damageColor(report.damage) }}>
                            {blocked ? "No network damage" : `−${report.damage} network health`}
                        </Typography>
                        {!report.gameOver && <Typography sx={{ color: "text.secondary" }}>+{report.reward} pts</Typography>}
                    </DialogTitle>
                    <DialogContent dividers sx={{ px: 4, display: "flex", flexDirection: "column", gap: 2 }}>
                        {report.intensity > 1 && (
                            <Typography sx={{ color: "text.secondary" }}>Intensity ×{report.intensity}</Typography>
                        )}
                        {removed.length > 0 && (
                            <Paper variant="outlined" sx={{ p: 2, borderColor: "error.main" }}>
                                <Typography sx={{ fontSize: 16 }}>
                                    Defenses removed (slots now open): {removed.join(", ")}
                                </Typography>
                            </Paper>
                        )}
                        {report.attacks.map(attack => <AttackCard key={attack.id} attack={attack} />)}
                    </DialogContent>
                    <DialogActions sx={{ px: 4, py: 2.5 }}>
                        <Button variant="contained" onClick={onClose} sx={{ width: 160 }}>
                            {report.gameOver ? "Continue" : "Next Wave"}
                        </Button>
                    </DialogActions>
                </>
            )}
        </Dialog>
    )
}
