import type { ContextBundle } from '../contracts/contextBundle';
import type { AgentState } from '../contracts/agentState';
import type { AgentResponse } from '../contracts/agentResponse';

export interface DraftPrefs {
    goal?: string;
    tone?: string;
    lengthLimit?: string; // e.g. "under 200 characters"
    channel?: 'linkedin_connect' | 'email' | 'linkedin_message';
}

export interface LlmProvider {
    /**
     * Generates the initial draft based on context and preferences.
     */
    generateDraft(bundle: ContextBundle, prefs: DraftPrefs): Promise<AgentResponse>;

    /**
     * Handles a conversational turn to refine the draft.
     */
    processTurn(
        bundle: ContextBundle,
        state: AgentState,
        instruction: string,
        rawInstruction?: string
    ): Promise<{ response: AgentResponse; nextState: AgentState }>;
}
