import "server-only"
import { cookies } from "next/headers"
import { createClient } from "@supabase/supabase-js"
import { NodeType, defenseName } from "./catalog"
import { Attack, GameData, GameState, lastCompletedWave } from "./engine"

export const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
})

// Seed data
export async function getGameData(): Promise<GameData> {
    const [techniques, interactions] = await Promise.all([
        supabase.from("techniques").select("technique_id, name, tactic, description"),
        supabase.from("interactions").select("technique_id, target_node, base_damage, mitigation_id, defense_damage")
            .order("defense_damage").order("mitigation_id"),
    ])
    if (techniques.error) throw techniques.error
    if (interactions.error) throw interactions.error

    const attacks: Record<string, Attack> = Object.fromEntries(techniques.data.map(t => [
        t.technique_id,
        { id: t.technique_id, name: t.name, tactic: t.tactic, description: t.description, targets: [] },
    ]))

    for (const row of interactions.data) {
        const { targets } = attacks[row.technique_id]
        let target = targets.find(t => t.node === row.target_node)
        if (!target) {
            target = { node: row.target_node as NodeType, baseDamage: row.base_damage, defenses: [] }
            targets.push(target)
        }
        target.defenses.push({ mitigationId: row.mitigation_id, defenseDamage: row.defense_damage })
    }

    return { attacks }
}

// MITRE description for each mitigation
export async function getMitigationDescriptions(): Promise<Record<string, string>> {
    const { data, error } = await supabase.from("mitigations").select("mitigation_id, description")
    if (error) throw error
    return Object.fromEntries(data.map(m => [m.mitigation_id, m.description]))
}

// Runs are saved using a cookie to id the player
export const RUN_COOKIE = "runId"
export const TUTORIAL_COOKIE = "tutorialRunId"

type RunRow = {
    id: string,
    state: GameState,
    status: "active" | "ended",
    started_at: string,
    ended_at: string | null,
    updated_at: string
}

export async function setRunCookie(runId: string, cookieName = RUN_COOKIE) {
    const cookieStore = await cookies()
    cookieStore.set(cookieName, runId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 30,
    })
}

// Loads the player's current run
export async function loadRun(cookieName = RUN_COOKIE): Promise<RunRow | null> {
    const runId = (await cookies()).get(cookieName)?.value
    if (!runId) return null

    const { data, error } = await supabase.from("game_runs").select("*").eq("id", runId).maybeSingle()
    if (error) throw error
    return data
}

// Saves the run's new state
export async function saveRun(runId: string, state: GameState, ended: boolean): Promise<RunRow> {
    const now = new Date().toISOString()
    const { data, error } = await supabase
        .from("game_runs")
        .update({ state, updated_at: now, ...(ended && { status: "ended", ended_at: now }) })
        .eq("id", runId)
        .select()
        .single()
    if (error) throw error
    return data
}

export const runTimeSeconds = (run: RunRow) => Math.floor((Date.parse(run.ended_at!) - Date.parse(run.started_at)) / 1000)


export type BrowserDefense = {
    node: NodeType,
    mitigationId: string,
    health: number,
    name: string
}

export type BrowserRun = {
    status: "active" | "ended",
    wave: number,
    points: number,
    netHealth: number,
    maxNetHealth: number,
    intensity: number,
    nodes: Record<NodeType, { owned: number }>,
    defenses: BrowserDefense[],
    // the next wave: each attack's name and the nodes it will hit
    incomingAttacks: { id: string, name: string, tactic: string, targets: NodeType[] }[],
    // only set once the run has ended, for the Game Over dialog
    result?: { wave: number, timeSeconds: number }
}

export function runForBrowser(run: RunRow, data: GameData): BrowserRun {
    const state = run.state

    const defenses = state.defenses.map(d => ({
        node: d.node,
        mitigationId: d.mitigationId,
        health: d.health,
        name: defenseName(d.mitigationId),
    }))

    const incomingAttacks = state.incomingAttacks.map(id => {
        const attack = data.attacks[id]
        return { id, name: attack.name, tactic: attack.tactic, targets: attack.targets.map(t => t.node) }
    })

    const browserRun: BrowserRun = {
        status: run.status,
        wave: state.wave,
        points: state.points,
        netHealth: state.netHealth,
        maxNetHealth: state.maxNetHealth,
        intensity: state.intensity,
        nodes: state.nodes,
        defenses,
        incomingAttacks,
    }

    if (run.status === "ended") {
        browserRun.result = { wave: lastCompletedWave(state), timeSeconds: runTimeSeconds(run) }
    }

    return browserRun
}

// Route helpers
export const jsonError = (error: string, status: number) => Response.json({ error }, { status })

export const readJson = (request: Request): Promise<Record<string, unknown>> => request.json().catch(() => ({}))
