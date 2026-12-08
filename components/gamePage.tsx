'use client'

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Box, Button, CircularProgress, Dialog, Paper, Typography } from "@mui/material"
import { IncomingAttacks, NetworkLinks, NetworkNode } from "./board"
import { LabelValue } from "./ui"
import RemediateDrawer from "./remediateDrawer"
import DefenseDialog from "./defenseDialog"
import WaveReportDialog from "./waveReportDialog"
import GameOverDialog from "./gameOverDialog"
import TutorialTip, { TIPS } from "./tutorialTip"
import { BOARD_HEIGHT, BOARD_WIDTH, NETWORK_NODES } from "@/lib/networkLayout"
import { NodeType } from "@/lib/catalog"
import { Action, api } from "@/lib/api"
import type { WaveReport } from "@/lib/engine"
import type { BrowserRun } from "@/lib/server"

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

async function loadOrStartRun() {
    const run = await api<BrowserRun | null>("runs", "GET")
    if (run?.status === "active") return run
    return api<BrowserRun>("runs")
}

// tutorial: play the one-wave tutorial run instead of the player's real game
export default function GamePage({ tutorial = false }: { tutorial?: boolean }) {
    const scale = useBoardScale()
    const router = useRouter()

    const [run, setRun] = useState<BrowserRun | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)
    const [busy, setBusy] = useState(false)
    const [descriptions, setDescriptions] = useState<Record<string, string>>({})

    const [remediateOpen, setRemediateOpen] = useState(false)
    const [defenseOpen, setDefenseOpen] = useState(false)
    const [defenseNode, setDefenseNode] = useState<NodeType>("edge")
    const [report, setReport] = useState<WaveReport | null>(null)
    const [reportOpen, setReportOpen] = useState(false)
    const [gameOverOpen, setGameOverOpen] = useState(false)
    const [tip, setTip] = useState<string | null>(tutorial ? "welcome" : null)
    const [seenTips, setSeenTips] = useState<string[]>([])

    const loadStarted = useRef(false)

    const load = () => {
        setLoadFailed(false)
        const request = tutorial ? api<BrowserRun>("tutorial") : loadOrStartRun()
        request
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
        api<Record<string, string>>("mitigations", "GET")
            .then(setDescriptions)
            .catch(err => console.error("Failed to load defense descriptions", err))
    }, [])

    const showTipOnce = (key: string) => {
        if (!tutorial || seenTips.includes(key)) return
        setSeenTips([...seenTips, key])
        setTip(key)
    }

    const act = async (action: Action) => {
        setBusy(true)
        try {
            const result = await api<{ run: BrowserRun, report?: WaveReport }>("action", "POST", { ...action, tutorial })
            setRun(result.run)
            if (result.report) {
                setReport(result.report)
                setReportOpen(true)
                showTipOnce("report")
            }
        } catch (err) {
            console.error("Action failed", err)
        } finally {
            setBusy(false)
        }
    }

    const closeReport = () => {
        setReportOpen(false)
        if (run?.status === "ended") setGameOverOpen(true)
    }

    const leaveGame = (path: string) => {
        setGameOverOpen(false)
        setReport(null)
        setTip(tutorial ? "welcome" : null)
        setSeenTips([])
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
                            showTipOnce("defenses")
                        }}
                    />
                ))}

                <Button
                    variant="outlined"
                    disabled={ended}
                    onClick={() => {
                        setRemediateOpen(true)
                        showTipOnce("remediate")
                    }}
                    sx={{
                        position: "absolute",
                        left: 34,
                        top: 757,
                        width: 250,
                        height: 62,
                        fontSize: 18,
                        "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.1)" },
                    }}>
                    Remediate
                </Button>

                {/* spans the full board width, so it ignores the mouse to keep the Remediate and Run buttons clickable */}
                <Typography sx={{ position: "absolute", left: 0, right: 0, top: 772, textAlign: "center", fontSize: 28, color: "text.secondary", pointerEvents: "none" }}>
                    {tutorial ? "Tutorial" : `Wave ${run.wave}`}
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

            {tutorial ? (
                <Dialog open={gameOverOpen} maxWidth="xs" fullWidth slotProps={{ paper: { variant: "outlined", sx: { p: 4.5, gap: 2 } } }}>
                    <Typography variant="h5" component="h2">Tutorial Complete</Typography>
                    <Typography sx={{ color: "text.secondary" }}>You&apos;re ready to defend the network for real.</Typography>
                    <Button variant="contained" onClick={() => leaveGame("/play")}>Play</Button>
                    <Button variant="outlined" onClick={() => leaveGame("/")}>Home</Button>
                </Dialog>
            ) : (
                <GameOverDialog open={gameOverOpen} wave={run.result?.wave ?? 0} timeSeconds={run.result?.timeSeconds ?? 0} onLeave={leaveGame} />
            )}

            {tip && <TutorialTip tip={TIPS[tip]} onNext={() => setTip(TIPS[tip].next ?? null)} />}
        </Box>
    )
}
