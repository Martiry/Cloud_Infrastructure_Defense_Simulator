'use client'

import { Button, Dialog, Link, Typography } from "@mui/material"
import { DEFENSE_MAX_HEALTH, DEFENSE_SLOTS, NODE_HEALTH_BONUS, RESTORE_HEALTH_AMOUNT } from "@/lib/catalog"
import { BLOCKED_ATTACK_BONUS, WAVE_REWARD } from "@/lib/engine"

type Tip = {
    title: string,
    paragraphs: string[],
    link?: { label: string, url: string },
    next?: string
}
export const TIPS: Record<string, Tip> = {
    welcome: {
        title: "Welcome",
        paragraphs: [
            "Congratulations, your team has successfully launched a cloud network, but standing up infrastructure is only half the battle! Now you need to defend it.",
            "The 7 connected services make up your board: solid lines are traffic between them, dashed lines are flows to logging.",
            "Keep the MITRE ATT&CK matrix open in another window to look up each technique and the mitigations that stop it.",
        ],
        link: { label: "Open the MITRE ATT&CK IaaS matrix", url: "https://attack.mitre.org/matrices/enterprise/cloud/iaas/" },
        next: "stats",
    },
    stats: {
        title: "Your Stats",
        paragraphs: [
            "Net Health is your network's health. If it reaches 0, the game is over.",
            "Def Health is the total health of all your placed defenses.",
            "Points are what you spend to defend your network. You earn more after every wave.",
        ],
        next: "incoming",
    },
    incoming: {
        title: "Incoming Attacks",
        paragraphs: [
            "Attacks come in waves, and each one is a real MITRE ATT&CK technique. The panel in the top right lists the next wave.",
            "This wave, Valid Accounts hits IAM and API Gateway, and Exploit Public-Facing Application hits Edge, API Gateway, and Database. Nodes an attack will hit are outlined in orange.",
        ],
        next: "run",
    },
    run: {
        title: "Ready?",
        paragraphs: [
            "Click a node to place defenses on it, or open Remediate to strengthen your network.",
            "When you're ready, press Run to launch the wave.",
        ],
    },
    defenses: {
        title: "Defenses",
        paragraphs: [
            `Each node offers 3 defenses (MITRE ATT&CK mitigations) and holds up to ${DEFENSE_SLOTS}. A defense only blocks the attacks MITRE links it to. For this wave, Multi-factor Authentication on IAM stops Valid Accounts.`,
            `When an attack hits, the best-fit defense takes the hit and loses health (${DEFENSE_MAX_HEALTH} max). Anything left over spills to the next defense on that node, then to your network. A defense that reaches 0 is removed, opening its slot.`,
        ],
    },
    remediate: {
        title: "Remediate",
        paragraphs: [
            `Buy Nodes: a node copy is an instant backup. If one of that node's defenses breaks, the copy kicks in and restores all of the node's defenses to full. Each copy also adds +${NODE_HEALTH_BONUS} max network health (Edge adds none), but the new health starts empty.`,
            `Repair restores a damaged defense to full health, and Restore Network Health adds +${RESTORE_HEALTH_AMOUNT} health.`,
        ],
    },
    report: {
        title: "Wave Report",
        paragraphs: [
            "Each attack shows what happened at every node it targeted: Blocked (a defense absorbed it all), Partially blocked (some damage got through), or Missing defense (no linked defense was placed). When damage got through, the report lists the defenses that would have helped.",
            `After each wave you earn ${WAVE_REWARD} points, plus ${BLOCKED_ATTACK_BONUS} for every attack you fully blocked.`,
        ],
    },
}

export default function TutorialTip({ tip, onNext }: { tip: Tip, onNext: () => void }) {
    return (
        <Dialog
            open
            hideBackdrop
            maxWidth="sm"
            fullWidth
            sx={{ "& .MuiDialog-container": { alignItems: "flex-end" } }}
            slotProps={{ paper: { variant: "outlined", sx: { p: 3.5, gap: 1.5, mb: 4, borderTop: 3, borderTopColor: "primary.main" } } }}>
            <Typography variant="h5" component="h2">{tip.title}</Typography>
            {tip.paragraphs.map(text => (
                <Typography key={text} sx={{ color: "text.secondary" }}>{text}</Typography>
            ))}
            {tip.link && (
                <Link href={tip.link.url} target="_blank" rel="noopener noreferrer">{tip.link.label}</Link>
            )}
            <Button variant="contained" size="small" onClick={onNext} sx={{ alignSelf: "flex-end", width: 120, mt: 1 }}>
                {tip.next ? "Next" : "Got it"}
            </Button>
        </Dialog>
    )
}
