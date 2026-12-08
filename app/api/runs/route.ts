import { getGameData, jsonError, loadRun, setRunCookie, supabase, toClientRun } from "@/lib/server"
import { GameState, startRun } from "@/lib/engine"

// The player's current run (active or ended)
export async function GET() {
    const run = await loadRun()
    if (!run) return jsonError("No run found", 404)
    return Response.json(toClientRun(run, await getGameData()))
}

// Starts a new run from default_game_state and draws wave 1; started_at is set by the database
export async function POST() {
    const defaults = await supabase.from("default_game_state").select("state").single()
    if (defaults.error) throw defaults.error

    const data = await getGameData()
    const created = await supabase.from("game_runs").insert({ state: startRun(defaults.data.state as GameState, data) }).select().single()
    if (created.error) throw created.error

    await setRunCookie(created.data.id)
    return Response.json(toClientRun(created.data, data), { status: 201 })
}
