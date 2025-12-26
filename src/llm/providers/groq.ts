import type { ContextBundle } from '../../contracts/contextBundle';
import type { AgentState } from '../../contracts/agentState';
import type { AgentResponse } from '../../contracts/agentResponse';
import type { LlmProvider, DraftPrefs } from '../types';
import { GroqClient, type CompletionMessage } from '../client';
import { safeParseWithRetry } from '../parse';
import { SYSTEM_PROMPT } from '../prompts/system';
import { buildGenerateDraftMessages } from '../prompts/draft';
import { buildRefineMessages } from '../prompts/refine';

export class GroqDirectProvider implements LlmProvider {
    private client: GroqClient;
    private model: string;

    constructor(apiKey: string, model: string) {
        this.client = new GroqClient(apiKey);
        this.model = model;
    }

    async generateDraft(bundle: ContextBundle, prefs: DraftPrefs): Promise<AgentResponse> {
        const promptMessages = buildGenerateDraftMessages(bundle, prefs);
        const messages: CompletionMessage[] = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...promptMessages.map(m => ({ role: 'user', content: m.content } as CompletionMessage))
        ];

        const raw = await this.client.completion({
            model: this.model,
            messages,
            response_format: { type: 'json_object' },
            temperature: 0.7
        });

        return safeParseWithRetry(raw, this.client, this.model);
    }

    async processTurn(bundle: ContextBundle, state: AgentState, instruction: string, rawInstruction?: string): Promise<{ response: AgentResponse; nextState: AgentState }> {
        const promptMessages = buildRefineMessages(bundle, state, instruction);
        const messages: CompletionMessage[] = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...promptMessages.map(m => ({ role: 'user', content: m.content } as CompletionMessage))
        ];

        const raw = await this.client.completion({
            model: this.model,
            messages,
            response_format: { type: 'json_object' },
            temperature: 0.7
        });

        const response = await safeParseWithRetry(raw, this.client, this.model);

        // Update State (simple append for MVP)
        // Real implementation would properly merge diffs into currentDraft
        const nextState: AgentState = {
            ...state,
            history: [
                ...state.history,
                { id: crypto.randomUUID(), role: 'user', content: rawInstruction || instruction, timestamp: new Date().toISOString() },
                { id: crypto.randomUUID(), role: 'assistant', content: JSON.stringify(response), timestamp: new Date().toISOString() }
            ],
            currentDraft: response.draft || state.currentDraft, // primitive update
            updatedAt: new Date().toISOString()
        };

        return { response, nextState };
    }
}
