import { z } from 'zod';

// Concrete diff format
export const TextChangeSchema = z.object({
    type: z.enum(['insert', 'delete', 'replace']),
    start: z.number().int().min(0),
    end: z.number().int().min(0),
    text: z.string().describe("Text to insert or replace with. Empty for delete."),
});

export const AgentResponseSchema = z.object({
    // Main output
    draft: z.string().optional().describe("The full text of the updated draft (optional if using changes)"),

    // Differential updates (more agentic)
    changes: z.array(TextChangeSchema).optional(),

    // Meta-commentary
    questions: z.array(z.string()).optional().describe("Clarifying questions for the user"),
    reasoning: z.string().optional().describe("Brief explanation of why changes were made"),

    // Signal attribution
    usedSignals: z.array(z.string()).optional().describe("IDs or snippets of signals used to generate this response"),
});

export type TextChange = z.infer<typeof TextChangeSchema>;
export type AgentResponse = z.infer<typeof AgentResponseSchema>;
