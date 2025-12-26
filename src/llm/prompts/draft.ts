import type { ContextBundle } from '../../contracts/contextBundle';
import type { DraftPrefs } from '../types';
import { JSON_SCHEMA_INSTRUCTION } from './system';

export function buildGenerateDraftMessages(bundle: ContextBundle, prefs: DraftPrefs) {
    const contextStr = JSON.stringify(bundle.content, null, 2);

    const userPrompt = `
Generate a draft message.

TARGET CONTEXT:
${contextStr}

PREFERENCES:
Goal: ${prefs.goal || 'Connect professionally'}
Tone: ${prefs.tone || 'Professional'}
Length: ${prefs.lengthLimit || 'Short'}
Channel: ${prefs.channel || 'linkedin_connect'}

${JSON_SCHEMA_INSTRUCTION}
`;

    return [
        { role: 'user', content: userPrompt }
    ];
}
