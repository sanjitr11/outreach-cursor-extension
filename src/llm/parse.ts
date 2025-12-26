import { AgentResponseSchema, type AgentResponse } from '../contracts/agentResponse';
import { GroqClient } from './client';

export async function safeParseWithRetry(
    content: string,
    client: GroqClient,
    model: string,
    _ctx?: string
): Promise<AgentResponse> {

    try {
        const json = JSON.parse(content);
        const parsed = AgentResponseSchema.parse(json);
        return parsed;
    } catch (e) {
        console.warn("JSON Parse/Validation Failed. Retrying...", e);

        // Retry Logic
        const repairPrompt = `
You generated invalid JSON in the previous turn. 
Fix the JSON to match the schema strictly.
Only output the corrected JSON.

FAILED OUTPUT:
${content.substring(0, 1000)}... (truncated)

ERROR:
${(e as Error).message}

SCHEMA REFRESH:
{
  "draft": "string",
  "changes": [],
  "questions": [],
  "reasoning": "string",
  "usedSignals": []
}
`;

        try {
            const repairedContent = await client.completion({
                model,
                messages: [{ role: 'user', content: repairPrompt }],
                response_format: { type: 'json_object' }
            });
            const repairedJson = JSON.parse(repairedContent);
            return AgentResponseSchema.parse(repairedJson);
        } catch (e2) {
            throw new Error(`Failed to repair JSON output: ${(e2 as Error).message}`);
        }
    }
}
