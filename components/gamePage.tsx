'use client'

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Alert, Box, Button, CircularProgress, Paper, Snackbar, Typography } from "@mui/material"
import { IncomingAttacks, NetworkLinks, NetworkNode } from "./board"
import { LabelValue } from "./ui"
import RemediateDrawer from "./remediateDrawer"
import DefenseDialog from "./defenseDialog"
import WaveReportDialog from "./waveReportDialog"
import GameOverDialog from "./gameOverDialog"
import { BOARD_HEIGHT, BOARD_WIDTH, NETWORK_NODES } from "@/lib/networkLayout"
import { NodeType } from "@/lib/catalog"
import { Action, api, ApiError } from "@/lib/api"
import type { WaveReport } from "@/lib/engine"
import type { ClientRun } from "@/lib/server"

function useBoardScale() {
    const [scale, setScale] = useState<number | null>(null)

    useLayoutEffect(() => {
        const update = () => setScale(Math.min(window.innerWidth / BOARD_WIDTH, window.innerHeight / BOARD_HEIGHT))
        update()
        window.addEventListener("resize", update)
        return () => window.removeEventListener("resize", update)
    }, [])

    return scale
}

// Resumes the player's active run, or starts a new one if there isn't one (or the last one ended)
async function loadOrStartRun() {
    try {
        const run = await api<ClientRun>("runs", { method: "GET" })
        if (run.status === "active") return run
    } catch (err) {
        if (!(err instanceof ApiError && err.status === 404)) throw err
    }
    return api<ClientRun>("runs")
}

export default function GamePage() {
    const scale = useBoardScale()
    const router = useRouter()

    const [run, setRun] = useState<ClientRun | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [descriptions, setDescriptions] = useState<Record<string, string>>({})

    const [remediateOpen, setRemediateOpen] = useState(false)
    const [defenseOpen, setDefenseOpen] = useState(false)
    const [defenseNode, setDefenseNode] = useState<NodeType>("edge")
    // report is kept after closing so the dialog doesn't blank out mid-animation
    const [report, setReport] = useState<WaveReport | null>(null)
    const [reportOpen, setReportOpen] = useState(false)
    const [gameOverOpen, setGameOverOpen] = useState(false)

    // Strict Mode runs effects twice in development; only create one run
    const loadStarted = useRef(false)

    const load = () => {
        setLoadFailed(false)
        loadOrStartRun()
            .then(setRun)
            .catch(err => {
                console.error("Failed to load run", err)
                setLoadFailed(true)
            })
    }

    useEffect(() => {
        if (loadStarted.current) return
        loadStarted.current = true
        load()
        api<Record<string, string>>("mitigations", { method: "GET" })
            .then(setDescriptions)
            .catch(err => console.error("Failed to load defense descriptions", err))
    }, [])

    // Sends one move to the server and replaces local state with the server's result
    const act = async (action: Action) => {
        setBusy(true)
        try {
            const result = await api<{ run: ClientRun, report?: WaveReport }>("action", { body: action })
            setRun(result.run)
            if (result.report) {
                setReport(result.report)
                setReportOpen(true)
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong")
            // The run changed underneath us (e.g. another tab); resync
            if (err instanceof ApiError && err.status === 409) load()
        } finally {
            setBusy(false)
        }
    }

    const closeReport = () => {
        setReportOpen(false)
        if (run?.status === "ended") setGameOverOpen(true)
    }

    // Next keeps /play mounted (hidden) after navigating away, so leaving the
    // Game Over dialog swaps the ended run for a fresh one from the default state
    const leaveGame = (path: string) => {
        setGameOverOpen(false)
        setReport(null)
        setRun(null)
        load()
        router.push(path)
    }

    if (!run) {
        return (
            <Box sx={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3 }}>
                {loadFailed ? (
                    <>
                        <Typography sx={{ fontSize: 20 }}>Couldn&apos;t load the game.</Typography>
                        <Button variant="outlined" onClick={load}>Retry</Button>
                    </>
                ) : (
                    <CircularProgress />
                )}
            </Box>
        )
    }

    const targeted = new Set(run.incomingAttacks.flatMap(a => a.targets))
    const ended = run.status === "ended"

    return (
        <Box sx={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <Box
                sx={{
                    position: "relative",
                    width: BOARD_WIDTH,
                    height: BOARD_HEIGHT,
                    flexShrink: 0,
                    transform: `scale(${scale ?? 1})`,
                    visibility: scale === null ? "hidden" : "visible",
                }}>
                <NetworkLinks />

                <Button
                    variant="outlined"
                    component={Link}
                    href="/"
                    sx={{ position: "absolute", left: 34, top: 28, width: 130, height: 48, minHeight: 0, fontSize: 18 }}>
                    Back
                </Button>

                <Paper
                    variant="outlined"
                    sx={{
                        position: "absolute",
                        left: 34,
                        top: 91,
                        width: 318,
                        height: 154,
                        px: 3,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        gap: 1.25,
                        fontSize: 20,
                    }}>
                    <LabelValue label="Net Health" value={`${run.netHealth}/${run.maxNetHealth}`} sx={{ fontSize: "inherit" }} />
                    <LabelValue label="Def Health" value={run.defenses.reduce((sum, d) => sum + d.health, 0)} sx={{ fontSize: "inherit" }} />
                    <LabelValue label="Points" value={run.points} sx={{ fontSize: "inherit" }} />
                </Paper>

                {run.incomingAttacks.length > 0 && <IncomingAttacks run={run} />}

                {NETWORK_NODES.map(node => (
                    <NetworkNode
                        key={node.id}
                        node={node}
                        owned={run.nodes[node.type].owned}
                        defenses={run.defenses.filter(d => d.node === node.type)}
                        targeted={targeted.has(node.type)}
                        onOpenDefenses={() => {
                            setDefenseNode(node.type)
                            setDefenseOpen(true)
                        }}
                    />
                ))}

                <Button
                    variant="outlined"
                    disabled={ended}
                    onClick={() => setRemediateOpen(true)}
                    sx={{ position: "absolute", left: 34, top: 757, width: 250, height: 62, fontSize: 18 }}>
                    Remediate
                </Button>

                <Typography sx={{ position: "absolute", left: 0, right: 0, top: 772, textAlign: "center", fontSize: 28, color: "text.secondary" }}>
                    Wave {run.wave}
                </Typography>

                <Button
                    variant="contained"
                    disabled={busy || ended}
                    onClick={() => act({ type: "resolveWave" })}
                    sx={{
                        position: "absolute",
                        left: 1400,
                        top: 757,
                        width: 180,
                        height: 70,
                        borderRadius: "50%",
                        fontSize: 26,
                        backgroundColor: "#c9694c",
                        color: "#fbeee9",
                        "&:hover": { backgroundColor: "#b45a3f" },
                    }}>
                    Run
                </Button>
            </Box>

            <RemediateDrawer open={remediateOpen} run={run} busy={busy || ended} onAction={act} onClose={() => setRemediateOpen(false)} />

            <DefenseDialog
                open={defenseOpen}
                node={defenseNode}
                run={run}
                descriptions={descriptions}
                busy={busy || ended}
                onAction={act}
                onClose={() => setDefenseOpen(false)}
            />

            <WaveReportDialog open={reportOpen} report={report} onClose={closeReport} />

            <GameOverDialog open={gameOverOpen} wave={run.result?.wave ?? 0} timeSeconds={run.result?.timeSeconds ?? 0} onLeave={leaveGame} />

            <Snackbar open={error !== null} autoHideDuration={4000} onClose={() => setError(null)} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert severity="error" variant="filled" onClose={() => setError(null)}>{error}</Alert>
            </Snackbar>
        </Box>
    )
}
