export interface CompletionMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface CompletionRequest {
    model: string;
    messages: CompletionMessage[];
    temperature?: number;
    max_tokens?: number;
    response_format?: { type: 'json_object' };
}

export class GroqClient {
    private apiKey: string;
    private baseUrl = 'https://api.groq.com/openai/v1/chat/completions';

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async completion(request: CompletionRequest): Promise<string> {
        const response = await fetch(this.baseUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const errBody = await response.text();
            let errorMessage = `Groq API Error: ${response.status} ${response.statusText}`;
            try {
                const json = JSON.parse(errBody);
                if (json.error?.message) errorMessage += ` - ${json.error.message}`;
            } catch (e) { } // ignore parse failure
            throw new Error(errorMessage);
        }

        const json = await response.json();
        const content = json.choices?.[0]?.message?.content;

        if (!content) {
            throw new Error('Groq API returned empty response');
        }

        return content;
    }
}
