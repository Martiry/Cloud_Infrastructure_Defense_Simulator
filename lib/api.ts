import type { NodeType } from "./catalog"

// Body for POST /api/action
export type Action = { type: string, node?: NodeType, mitigationId?: string }

// Browser-side helper for the game's route handlers. Throws with the server's error message on failure.
export async function api<T>(path: string, options: { method?: "GET" | "POST", body?: unknown } = {}): Promise<T> {
    const { method = "POST", body } = options
    const res = await fetch(`/api/${path}`, {
        method,
        headers: body === undefined ? undefined : { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    })

    const text = await res.text()
    const data = text ? JSON.parse(text) : null
    if (!res.ok) throw new ApiError(data?.error ?? `Request failed (${res.status})`, res.status)
    return data as T
}

export class ApiError extends Error {
    constructor(message: string, readonly status: number) {
        super(message)
        this.name = "ApiError"
    }
}
