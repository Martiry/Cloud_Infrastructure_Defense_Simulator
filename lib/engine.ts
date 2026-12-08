import {
    DEFENSE_MAX_HEALTH, DEFENSE_SLOTS, NODE_CATALOG, NODE_DEFENSES, NodeType, REPAIR_COST, RESTORE_HEALTH_AMOUNT, RESTORE_HEALTH_COST,
    defenseCost, defenseName,
} from "./catalog"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PlacedDefense = {
    node: NodeType,
    mitigationId: string,
    health: number
}

// Shape stored in game_runs.state (and default_game_state.state)
export type GameState = {
    // the wave currently incoming
    wave: number,
    points: number,
    netHealth: number,
    maxNetHealth: number,
    intensity: number,
    nodes: Record<NodeType, { owned: number }>,
    defenses: PlacedDefense[],
    completedAttacks: string[],
    incomingAttacks: string[]
}

export type Attack = {
    id: string,
    name: string,
    tactic: string,
    description: string,
    targets: {
        node: NodeType,
        baseDamage: number,
        // linked defenses, best fit (lowest defenseDamage) first
        defenses: { mitigationId: string, defenseDamage: number }[]
    }[]
}

// Static lookup data loaded from the techniques and interactions tables
export type GameData = {
    attacks: Record<string, Attack>
}

type DefenseInfo = { mitigationId: string, name: string }

export type TargetReport = {
    node: NodeType,
    // blocked: nothing got through; partial: linked defenses absorbed some; missing: no linked defense placed
    result: "blocked" | "partial" | "missing",
    damage: number,
    absorbed: (DefenseInfo & { healthLost: number })[],
    // linked defenses not placed on the node; only listed when damage got through
    wouldHaveHelped: DefenseInfo[],
    // spare copies that failed over during this hit
    backupsUsed: number,
    removed: DefenseInfo[]
}

export type AttackReport = {
    id: string,
    name: string,
    tactic: string,
    description: string,
    damage: number,
    targets: TargetReport[]
}

export type WaveReport = {
    wave: number,
    intensity: number,
    attacks: AttackReport[],
    damage: number,
    reward: number,
    gameOver: boolean
}

// ---------------------------------------------------------------------------
// Wave and scoring rules (placeholder balance values)
// ---------------------------------------------------------------------------

const INTENSITY_STEP = 0.25
export const WAVE_REWARD = 12
export const BLOCKED_ATTACK_BONUS = 2

const waveSize = (wave: number) => (wave <= 1 ? 2 : wave === 2 ? 3 : 4)
const scaleDamage = (damage: number, intensity: number) => Math.ceil(damage * intensity)
export const lastCompletedWave = (state: GameState) => Math.max(0, state.wave - 1)

function spend(state: GameState, cost: number) {
    if (cost > state.points) throw new Error(`Not enough points (need ${cost}, have ${state.points})`)
    state.points -= cost
}

function findDefense(state: GameState, node: NodeType, mitigationId: string) {
    const defense = state.defenses.find(d => d.node === node && d.mitigationId === mitigationId)
    if (!defense) throw new Error("That defense isn't on this node")
    return defense
}

export function placeDefense(state: GameState, node: NodeType, mitigationId: string) {
    const onNode = state.defenses.filter(d => d.node === node)
    if (!NODE_DEFENSES[node].includes(mitigationId)) throw new Error("That defense can't go on this node")
    if (onNode.some(d => d.mitigationId === mitigationId)) throw new Error("That defense is already on this node")
    if (onNode.length >= DEFENSE_SLOTS) throw new Error(`A node holds at most ${DEFENSE_SLOTS} defenses`)
    spend(state, defenseCost(mitigationId))
    state.defenses.push({ node, mitigationId, health: DEFENSE_MAX_HEALTH })
}

export function removeDefense(state: GameState, node: NodeType, mitigationId: string) {
    const defense = findDefense(state, node, mitigationId)
    state.defenses = state.defenses.filter(d => d !== defense)
}

export function repairDefense(state: GameState, node: NodeType, mitigationId: string) {
    const defense = findDefense(state, node, mitigationId)
    if (defense.health >= DEFENSE_MAX_HEALTH) throw new Error("That defense is already at full health")
    spend(state, REPAIR_COST)
    defense.health = DEFENSE_MAX_HEALTH
}

export function restoreHealth(state: GameState) {
    if (state.netHealth >= state.maxNetHealth) throw new Error("Network health is already at maximum")
    spend(state, RESTORE_HEALTH_COST)
    state.netHealth = Math.min(state.maxNetHealth, state.netHealth + RESTORE_HEALTH_AMOUNT)
}

// A copy is a backup for that node's defenses
export function buyNode(state: GameState, node: NodeType) {
    const info = NODE_CATALOG[node]
    spend(state, info.cost)
    state.nodes[node].owned += 1
    state.maxNetHealth += info.healthBonus
}

// ---------------------------------------------------------------------------
// Waves
// ---------------------------------------------------------------------------

// Fills incomingAttacks for state.wave. When too few unused attacks remain, the pool resets and intensity rises.
// Also used to draw wave 1 when a new run starts.
export function drawWave(state: GameState, data: GameData) {
    const size = waveSize(state.wave)
    const pool = Object.keys(data.attacks)
    let remaining = pool.filter(id => !state.completedAttacks.includes(id))
    if (remaining.length < size) {
        state.completedAttacks = []
        state.intensity += INTENSITY_STEP
        remaining = pool
    }

    const drawn: string[] = []
    for (let i = 0; i < size; i++) {
        const index = Math.floor(Math.random() * remaining.length)
        drawn.push(remaining[index])
        remaining = remaining.filter((_, j) => j !== index)
    }

    state.completedAttacks.push(...drawn)
    state.incomingAttacks = drawn
}

function resolveAttack(state: GameState, attack: Attack): AttackReport {
    const brokenNodes = new Set<NodeType>()
    const targets: TargetReport[] = attack.targets.map(target => {
        const onNode = state.defenses.filter(d => d.node === target.node)
        const linked = target.defenses.flatMap(link => {
            const placed = onNode.find(d => d.mitigationId === link.mitigationId)
            return placed ? [{ placed, defenseDamage: link.defenseDamage }] : []
        })

        const report: TargetReport = {
            node: target.node,
            result: "missing",
            damage: 0,
            absorbed: [],
            wouldHaveHelped: [],
            backupsUsed: 0,
            removed: [],
        }

        if (linked.length === 0) {
            report.damage = scaleDamage(target.baseDamage, state.intensity)
        } else {
            let incoming = scaleDamage(linked[0].defenseDamage, state.intensity)
            let i = 0
            while (incoming > 0 && i < linked.length) {
                const { placed } = linked[i]
                const taken = Math.min(incoming, placed.health)
                placed.health -= taken
                incoming -= taken
                const absorbed = report.absorbed.find(a => a.mitigationId === placed.mitigationId)
                if (absorbed) absorbed.healthLost += taken
                else report.absorbed.push({ mitigationId: placed.mitigationId, name: defenseName(placed.mitigationId), healthLost: taken })

                if (placed.health > 0) {
                    i++
                } else if (state.nodes[target.node].owned > 1) {
                    state.nodes[target.node].owned -= 1
                    onNode.forEach(d => { d.health = DEFENSE_MAX_HEALTH })
                    report.backupsUsed += 1
                    i = 0
                } else {
                    brokenNodes.add(target.node)
                    i++
                }
            }
            report.damage = incoming
            report.result = incoming === 0 ? "blocked" : "partial"
        }

        if (report.damage > 0) {
            report.wouldHaveHelped = target.defenses
                .filter(link => !onNode.some(d => d.mitigationId === link.mitigationId))
                .map(link => ({ mitigationId: link.mitigationId, name: defenseName(link.mitigationId) }))
        }

        state.netHealth = Math.max(0, state.netHealth - report.damage)
        return report
    })

    for (const node of brokenNodes) {
        const report = targets.find(t => t.node === node)!
        report.removed = state.defenses
            .filter(d => d.node === node && d.health === 0)
            .map(d => ({ mitigationId: d.mitigationId, name: defenseName(d.mitigationId) }))
        state.defenses = state.defenses.filter(d => d.node !== node || d.health > 0)
    }

    return {
        id: attack.id,
        name: attack.name,
        tactic: attack.tactic,
        description: attack.description,
        damage: targets.reduce((sum, t) => sum + t.damage, 0),
        targets,
    }
}

// Changes the state it's given and returns the report.
export function resolveWave(state: GameState, data: GameData): WaveReport {
    const { wave, intensity } = state

    const attacks = state.incomingAttacks.map(id => resolveAttack(state, data.attacks[id]))
    const damage = attacks.reduce((sum, a) => sum + a.damage, 0)
    const gameOver = state.netHealth <= 0

    let reward = 0
    if (gameOver) {
        state.incomingAttacks = []
    } else {
        reward = WAVE_REWARD + BLOCKED_ATTACK_BONUS * attacks.filter(a => a.damage === 0).length
        state.points += reward
        state.wave += 1
        drawWave(state, data)
    }

    return { wave, intensity, attacks, damage, reward, gameOver }
}
