import { TUTORIAL_COOKIE, getGameData, setRunCookie, supabase, runForBrowser } from "@/lib/server"

// Starts a fresh tutorial run from tutorial_state
export async function POST() {
    const tutorial = await supabase.from("tutorial_state").select("state").single()
    if (tutorial.error) throw tutorial.error

    const created = await supabase.from("game_runs").insert({ state: tutorial.data.state }).select().single()
    if (created.error) throw created.error

    await setRunCookie(created.data.id, TUTORIAL_COOKIE)
    return Response.json(runForBrowser(created.data, await getGameData()), { status: 201 })
}
