import "server-only"
import { cacheLife } from "next/cache"
import { cookies } from "next/headers"
import { createClient } from "@supabase/supabase-js"
import { NodeType, defenseName } from "./catalog"
import { Attack, GameData, GameState, lastCompletedWave } from "./engine"

// RLS blocks the anon key on every table, so route handlers use the service role key, which must never reach the browser
export const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
})

// ---------------------------------------------------------------------------
// Seed data (cached instead of queried on every move)
// ---------------------------------------------------------------------------

export async function getGameData(): Promise<GameData> {
    "use cache"
    cacheLife("hours")

    const [techniques, interactions] = await Promise.all([
        supabase.from("techniques").select("technique_id, name, tactic, description"),
        // best-fit defenses first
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

// MITRE description for each mitigation in the defense catalog, keyed by mitigation ID
export async function getMitigationDescriptions(): Promise<Record<string, string>> {
    "use cache"
    cacheLife("hours")

    const { data, error } = await supabase.from("mitigations").select("mitigation_id, description")
    if (error) throw error
    return Object.fromEntries(data.map(m => [m.mitigation_id, m.description]))
}

// ---------------------------------------------------------------------------
// Runs (the player's run id lives in a cookie)
// ---------------------------------------------------------------------------

const RUN_COOKIE = "runId"

type RunRow = {
    id: string,
    state: GameState,
    status: "active" | "ended",
    started_at: string,
    ended_at: string | null,
    updated_at: string
}

export async function setRunCookie(runId: string) {
    const cookieStore = await cookies()
    cookieStore.set(RUN_COOKIE, runId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 30,
    })
}

// The run whose id is in the player's cookie, or null if there isn't one
export async function loadRun(): Promise<RunRow | null> {
    const runId = (await cookies()).get(RUN_COOKIE)?.value
    if (!runId) return null

    const { data, error } = await supabase.from("game_runs").select("*").eq("id", runId).maybeSingle()
    if (error) throw error
    return data
}

// Writes the new state only if nobody else saved since this run was loaded (e.g. a second tab).
// Returns the updated row, or null on conflict.
export async function saveRun(run: RunRow, state: GameState, ended = false): Promise<RunRow | null> {
    const now = new Date().toISOString()
    const { data, error } = await supabase
        .from("game_runs")
        .update({ state, updated_at: now, ...(ended && { status: "ended", ended_at: now }) })
        .eq("id", run.id)
        .eq("updated_at", run.updated_at)
        .select()
        .maybeSingle()
    if (error) throw error
    return data
}

// Run time in whole seconds for an ended run, from the server's own timestamps
export const runTimeSeconds = (run: RunRow) => Math.floor((Date.parse(run.ended_at!) - Date.parse(run.started_at)) / 1000)

// What the browser sees: the state plus each incoming attack's name and targets
export function toClientRun(run: RunRow, data: GameData) {
    const { state } = run
    return {
        ...state,
        status: run.status,
        defenses: state.defenses.map(d => ({ ...d, name: defenseName(d.mitigationId) })),
        incomingAttacks: state.incomingAttacks.map(id => {
            const attack = data.attacks[id]
            return { id, name: attack.name, tactic: attack.tactic, targets: attack.targets.map(t => t.node) }
        }),
        ...(run.status === "ended" && {
            result: { wave: lastCompletedWave(state), timeSeconds: runTimeSeconds(run) },
        }),
    }
}

export type ClientRun = ReturnType<typeof toClientRun>
export type ClientDefense = ClientRun["defenses"][number]

// ---------------------------------------------------------------------------
// Route helpers
// ---------------------------------------------------------------------------

export const jsonError = (error: string, status: number) => Response.json({ error }, { status })

export const readJson = (request: Request): Promise<Record<string, unknown>> => request.json().catch(() => ({}))
