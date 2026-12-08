import { LEADERBOARD_SIZE, NAME_LENGTH, sanitizeName } from "@/lib/leaderboard"
import { jsonError, loadRun, readJson, runTimeSeconds, supabase } from "@/lib/server"
import { lastCompletedWave } from "@/lib/engine"

// Top runs: highest wave first, fastest time breaks ties
export async function GET() {
    const { data, error } = await supabase
        .from("leaderboard")
        .select("id, name, wave, timeSeconds:time_seconds")
        .order("wave", { ascending: false })
        .order("time_seconds", { ascending: true })
        .limit(LEADERBOARD_SIZE)
    if (error) throw error
    return Response.json(data)
}

// Body: { name }. Wave and time come from the player's ended run, never from the browser.
export async function POST(request: Request) {
    const run = await loadRun()
    if (!run) return jsonError("No run found", 404)
    if (run.status !== "ended") return jsonError("The run hasn't ended", 409)

    const { name } = await readJson(request)
    const initials = sanitizeName(String(name ?? ""))
    if (initials.length !== NAME_LENGTH) return jsonError(`Name must be ${NAME_LENGTH} letters`, 400)

    const { error } = await supabase.from("leaderboard").insert({
        run_id: run.id,
        name: initials,
        wave: lastCompletedWave(run.state),
        time_seconds: runTimeSeconds(run),
    })
    if (error?.code === "23505") return jsonError("This run is already on the leaderboard", 409)
    if (error) throw error
    return new Response(null, { status: 201 })
}
