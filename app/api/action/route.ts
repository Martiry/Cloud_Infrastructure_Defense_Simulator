import { isNodeType } from "@/lib/catalog"
import { getGameData, jsonError, loadRun, readJson, saveRun, toClientRun } from "@/lib/server"
import {
    EngineError, GameData, GameState, WaveReport, buyNode, placeDefense, removeDefense, repairDefense, resolveWave, restoreHealth,
} from "@/lib/engine"

// Validates the body and applies one move; bad input and illegal moves both throw EngineError (400)
function applyAction(state: GameState, data: GameData, { type, node, mitigationId }: Record<string, unknown>): { state: GameState, report?: WaveReport } {
    if (type === "resolveWave") return resolveWave(state, data)
    if (type === "restoreHealth") return { state: restoreHealth(state) }
    if (!isNodeType(node)) throw new EngineError("Expected a node")
    if (type === "buyNode") return { state: buyNode(state, node) }
    if (typeof mitigationId !== "string") throw new EngineError("Expected a mitigationId")
    if (type === "placeDefense") return { state: placeDefense(state, node, mitigationId) }
    if (type === "removeDefense") return { state: removeDefense(state, node, mitigationId) }
    if (type === "repairDefense") return { state: repairDefense(state, node, mitigationId) }
    throw new EngineError(`Unknown action ${type}`)
}

// Body: { type, node?, mitigationId? }. Every move on the active run goes through here.
// Resolving a wave ends the run (recording ended_at) if network health reaches 0.
export async function POST(request: Request) {
    const body = await readJson(request)
    const run = await loadRun()
    if (!run) return jsonError("No run found", 404)
    if (run.status !== "active") return jsonError("This run has ended", 409)

    const data = await getGameData()
    let result: ReturnType<typeof applyAction>
    try {
        result = applyAction(run.state, data, body)
    } catch (err) {
        if (err instanceof EngineError) return jsonError(err.message, 400)
        throw err
    }

    const saved = await saveRun(run, result.state, result.report?.gameOver)
    if (!saved) return jsonError("The run changed; reload and try again", 409)
    return Response.json({ run: toClientRun(saved, data), report: result.report })
}
