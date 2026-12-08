import { getGameData, loadRun, setRunCookie, supabase, runForBrowser } from "@/lib/server"
import { GameState, drawWave } from "@/lib/engine"

// The player's current run
export async function GET() {
    const run = await loadRun()
    if (!run) return Response.json(null)
    return Response.json(runForBrowser(run, await getGameData()))
}

// Starts a new run
export async function POST() {
    const defaults = await supabase.from("default_game_state").select("state").single()
    if (defaults.error) throw defaults.error

    const data = await getGameData()
    const state = defaults.data.state as GameState
    drawWave(state, data)

    const created = await supabase.from("game_runs").insert({ state }).select().single()
    if (created.error) throw created.error

    await setRunCookie(created.data.id)
    return Response.json(runForBrowser(created.data, data), { status: 201 })
}
