export const LEADERBOARD_SIZE = 10
export const NAME_LENGTH = 3

export type LeaderboardEntry = {
    id: number,
    name: string,
    wave: number,
    // total time played, in seconds
    timeSeconds: number
}

export function formatTime(totalSeconds: number) {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
}

// Initials are letters only, max 3 characters
export function sanitizeName(value: string) {
    return value.replace(/[^a-z]/gi, "").toUpperCase().slice(0, NAME_LENGTH)
}
