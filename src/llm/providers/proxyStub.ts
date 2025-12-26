import type { ContextBundle } from '../../contracts/contextBundle';
import type { AgentState } from '../../contracts/agentState';
import type { AgentResponse } from '../../contracts/agentResponse';
import type { LlmProvider, DraftPrefs } from '../types';

export class ProxyStubProvider implements LlmProvider {
    constructor(_opts?: any) { }

    async generateDraft(_bundle: ContextBundle, _prefs: DraftPrefs): Promise<AgentResponse> {
        throw new Error("Proxy Provider not implemented yet. Please switch to Groq Direct mode in Settings.");
    }

    async processTurn(_bundle: ContextBundle, _state: AgentState, _instruction: string, _rawInstruction?: string): Promise<{ response: AgentResponse; nextState: AgentState }> {
        throw new Error("Proxy Provider not implemented yet. Please switch to Groq Direct mode in Settings.");
    }
}
