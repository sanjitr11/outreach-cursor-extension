import type { ContextBundle } from './contextBundle';
import type { AgentState } from './agentState';
import type { AgentResponse } from './agentResponse';

export const ExampleContextBundle: ContextBundle = {
    title: "Bill Gates | LinkedIn",
    metadata: {
        sourceUrl: "https://www.linkedin.com/in/williamhgates/",
        collectedAt: new Date().toISOString(),
        version: "1.0.0",
        sizeBytes: 1024,
        provenance: "linkedin-extension"
    },
    content: {
        kind: "linkedin-profile",
        data: {
            name: "Bill Gates",
            headline: "Co-chair, Bill & Melinda Gates Foundation",
            location: "Seattle, Washington, United States",
            about: "Co-chair of the Bill & Melinda Gates Foundation...",
            experience: [
                {
                    title: "Co-chair",
                    company: "Bill & Melinda Gates Foundation",
                    description: "Leading the foundation..."
                }
            ],
            education: [
                { school: "Harvard University", degree: "dropped out" }
            ],
            recentActivity: [
                { text: "Excited to share our annual letter." }
            ],
            rawText: "Bill Gates LinkedIn Profile..."
        }
    }
};

export const ExampleAgentState: AgentState = {
    conversationId: "uuid-1234-5678",
    goal: "Reach out to discuss climate tech investment",
    tone: "Professional but warm",
    history: [
        {
            id: "msg-1",
            role: "user",
            content: "Draft a message to Bill",
            timestamp: new Date().toISOString()
        }
    ],
    currentDraft: null,
    draftVersions: [],
    updatedAt: new Date().toISOString()
};

export const ExampleAgentResponse: AgentResponse = {
    draft: "Hi Bill, I admire your work in climate tech...",
    changes: [
        { type: "insert", start: 0, end: 0, text: "Hi Bill," }
    ],
    questions: ["Should I mention a specific project?"],
    reasoning: "Started with a polite greeting acknowledging his interests."
};
