export const LEADERBOARD_SIZE = 10
export const NAME_LENGTH = 3

export type LeaderboardEntry = {
    id: string,
    name: string,
    wave: number,
    // total time played, in seconds
    timeSeconds: number
}

// Placeholder rows until the leaderboard table is wired up
export const PLACEHOLDER_ENTRIES: LeaderboardEntry[] = [
    { id: "1", name: "RAM", wave: 1, timeSeconds: 31 },
    { id: "2", name: "JIM", wave: 3, timeSeconds: 22 * 60 + 15 },
]

export function formatTime(totalSeconds: number) {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
}

// Initials are letters only, max 3 characters
export function sanitizeName(value: string) {
    return value.replace(/[^a-z]/gi, "").toUpperCase().slice(0, NAME_LENGTH)
}
