import { z } from 'zod';

export const SettingsSchema = z.discriminatedUnion('providerMode', [
    z.object({
        providerMode: z.literal('groq_direct'),
        apiKey: z.string().min(1, "Groq API Key is required"),
        model: z.string().default('llama-3.1-70b-versatile'),
    }),
    z.object({
        providerMode: z.literal('proxy'),
        // Proxy might not need an API key if it uses session auth, but good placeholders:
        proxyUrl: z.string().optional(),
        model: z.string().default('default'),
    }),
]);

export type Settings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
    providerMode: 'groq_direct',
    apiKey: '',
    model: 'llama-3.3-70b-versatile'
};
