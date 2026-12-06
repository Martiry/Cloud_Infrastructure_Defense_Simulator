import { supabase } from "@/lib/supabase"
import { LEADERBOARD_SIZE, LeaderboardEntry } from "@/lib/leaderboard"

// Top runs: highest wave first, fastest time breaks ties
export async function GET() {
    const { data, error } = await supabase
        .from("leaderboard")
        .select("id, name, wave, time_seconds")
        .order("wave", { ascending: false })
        .order("time_seconds", { ascending: true })
        .limit(LEADERBOARD_SIZE)

    if (error) {
        console.error("Failed to load leaderboard", error)
        return Response.json({ error: "Failed to load leaderboard" }, { status: 500 })
    }

    const entries: LeaderboardEntry[] = data.map(row => ({
        id: String(row.id),
        name: row.name,
        wave: row.wave,
        timeSeconds: row.time_seconds,
    }))

    return Response.json(entries)
}
