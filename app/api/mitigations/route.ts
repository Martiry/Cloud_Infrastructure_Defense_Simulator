import { getMitigationDescriptions } from "@/lib/server"

// { [mitigationId]: description } for the defense dialog
export async function GET() {
    return Response.json(await getMitigationDescriptions())
}
