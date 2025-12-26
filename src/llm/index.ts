import type { Settings } from '../utils/settingsTypes';
import type { LlmProvider } from './types';
import { GroqDirectProvider } from './providers/groq';
import { ProxyStubProvider } from './providers/proxyStub';

export * from './types';
export * from './client';

export function getProvider(settings: Settings): LlmProvider {
    if (settings.providerMode === 'groq_direct') {
        if (!settings.apiKey) {
            throw new Error("Groq API Key is missing. Please configure it in Settings.");
        }
        return new GroqDirectProvider(settings.apiKey, settings.model);
    }

    if (settings.providerMode === 'proxy') {
        return new ProxyStubProvider();
    }

    throw new Error("Unknown provider mode");
}
