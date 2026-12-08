import { getMitigationDescriptions } from "@/lib/server"

// Returns the MITRE description for each mitigation ID
export async function GET() {
    return Response.json(await getMitigationDescriptions())
}
