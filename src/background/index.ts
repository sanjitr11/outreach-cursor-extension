// Background Service Worker
// Handles background tasks, API calls, and browser events.

import { MessageType, type ExtensionMessage } from '../contracts/messages';
import { SettingsSchema, DEFAULT_SETTINGS } from '../utils/settingsTypes';
import { getProvider } from '../llm/index';

console.log('[Outreach Agent] Service Worker Initialized');

chrome.runtime.onInstalled.addListener(() => {
    console.log('[Outreach Agent] Installed successfully');
});

// Settings Management
async function getSettings() {
    const data = await chrome.storage.local.get('llmSettings');
    if (!data.llmSettings) return DEFAULT_SETTINGS;
    try {
        return SettingsSchema.parse(data.llmSettings);
    } catch (e) {
        console.warn('Invalid settings found, reverting to default', e);
        return DEFAULT_SETTINGS;
    }
}

// Message Dispatcher
chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
    console.log('[Background] Received:', message.type);

    (async () => {
        try {
            const settings = await getSettings();
            const provider = getProvider(settings);

            switch (message.type) {
                case MessageType.GENERATE_DRAFT: {
                    const { bundle, prefs } = message.payload;
                    console.log('[Background] Generating draft...');
                    const result = await provider.generateDraft(bundle, prefs || {});
                    sendResponse({ success: true, data: result });
                    break;
                }

                case MessageType.CHAT_TURN: {
                    const { bundle, state, instruction, rawInstruction } = message.payload;
                    console.log('[Background] Processing chat turn...', { instruction, rawInstruction });
                    const result = await provider.processTurn(bundle, state, instruction, rawInstruction);
                    sendResponse({ success: true, data: result });
                    break;
                }

                // Add explicit case for CHAT_TURN if I update the enum, 
                // but for now I'll just check if the type matches what the UI sends.
                default:
                    // Pass through or ignore
                    break;
            }
        } catch (e) {
            console.error('[Background] Error:', e);
            sendResponse({ success: false, error: (e as Error).message });
        }
    })();

    return true; // Async response
});
