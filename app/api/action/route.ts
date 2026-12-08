import { RUN_COOKIE, TUTORIAL_COOKIE, getGameData, jsonError, loadRun, readJson, saveRun, runForBrowser } from "@/lib/server"
import { WaveReport, buyNode, placeDefense, removeDefense, repairDefense, resolveWave, restoreHealth } from "@/lib/engine"
import type { Action } from "@/lib/api"

// Every move on the player's active run
export async function POST(request: Request) {
    const { type, node, mitigationId, tutorial } = (await readJson(request)) as Action
    const run = await loadRun(tutorial ? TUTORIAL_COOKIE : RUN_COOKIE)
    if (!run) return jsonError("No run found", 404)
    if (run.status !== "active") return jsonError("This run has ended", 409)

    const data = await getGameData()
    const state = run.state
    let report: WaveReport | undefined

    // Each engine function changes state directly
    try {
        if (type === "resolveWave") report = resolveWave(state, data)
        else if (type === "restoreHealth") restoreHealth(state)
        else if (type === "buyNode") buyNode(state, node!)
        else if (type === "placeDefense") placeDefense(state, node!, mitigationId!)
        else if (type === "removeDefense") removeDefense(state, node!, mitigationId!)
        else if (type === "repairDefense") repairDefense(state, node!, mitigationId!)
        else throw new Error(`Unknown action ${type}`)
    } catch (err) {
        return jsonError((err as Error).message, 400)
    }

    // Resolving a wave ends the run 
    // The tutorial is a single wave
    const ended = report?.gameOver || (tutorial === true && type === "resolveWave")
    const saved = await saveRun(run.id, state, ended)
    return Response.json({ run: runForBrowser(saved, data), report })
}
