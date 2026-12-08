import type { NodeType } from "./catalog"

export type Action = { type: string, node?: NodeType, mitigationId?: string, tutorial?: boolean }

export async function api<T>(path: string, method = "POST", body?: unknown): Promise<T> {
    const res = await fetch(`/api/${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    return data
}
