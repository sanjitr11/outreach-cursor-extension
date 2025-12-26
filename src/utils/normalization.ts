/**
 * Normalizes user instructions into tagged prompts for better LLM adherence.
 * 
 * Rules:
 * - Shorter -> [CHANNEL=linkedin_dm][MAX_CHARS=400]
 * - Formal -> [TONE=formal]
 * - Casual -> [TONE=casual]
 * - Ask -> [ACTION=add_ask]
 */
export function normalizeInstruction(text: string): string {
    const lower = text.toLowerCase();
    const tags: string[] = [];

    // Length constraints
    if (lower.includes('shorter') || lower.includes('brief') || lower.includes('concise')) {
        tags.push('[CHANNEL=linkedin_dm]');
        tags.push('[MAX_CHARS=400]');
    }

    // Tone constraints
    if (lower.includes('formal') || lower.includes('professional')) {
        tags.push('[TONE=formal]');
    } else if (lower.includes('casual') || lower.includes('friendly')) {
        tags.push('[TONE=casual]');
    }

    // Content Actions
    if (lower.includes('ask') || lower.includes('question') || lower.includes('call to action')) {
        tags.push('[ACTION=add_ask]');
    }

    if (tags.length === 0) return text;

    return `${tags.join('')} ${text}`;
}
