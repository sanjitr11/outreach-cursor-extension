import { z } from 'zod';

export const MessageRoleSchema = z.enum(['user', 'assistant', 'system']);

export const ChatMessageSchema = z.object({
    id: z.string(),
    role: MessageRoleSchema,
    content: z.string(),
    timestamp: z.string().datetime(),
});

export const AgentStateSchema = z.object({
    conversationId: z.string().uuid(),

    // Configuration / Intent
    goal: z.string().describe("The user's objective for this outreach"),
    tone: z.string().optional(),

    // Conversation History
    history: z.array(ChatMessageSchema),

    // Current Artifact State
    currentDraft: z.string().nullable(),
    draftVersions: z.array(z.string()).default([]),

    // Metadata
    updatedAt: z.string().datetime(),
});

export type AgentState = z.infer<typeof AgentStateSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
