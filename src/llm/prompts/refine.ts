import type { ContextBundle } from '../../contracts/contextBundle';
import type { AgentState } from '../../contracts/agentState';

export function buildRefineMessages(bundle: ContextBundle, state: AgentState, instruction: string): { role: string, content: string }[] {
    const currentDraft = state.currentDraft || "";

    const userContent = `
CONTEXT:
Target: ${(bundle.content as any).data?.name}
Role: ${(bundle.content as any).data?.headline}

CURRENT DRAFT:
"""
${currentDraft}
"""

INSTRUCTION:
${instruction}

SYSTEM NOTE: 
1. You must return result as strictly structured JSON.
2. You must include the FULLY UPDATED DRAFT in the 'draft' field. Do not use placeholders.
3. Your 'thought' should briefly explain the change.
4. Reply ONLY with the draft or 'Updated draft:' + draft. NO filler.
`.trim();

    return [
        { role: 'user', content: userContent }
    ];
}
