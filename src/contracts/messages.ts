import { ContextBundleSchema } from './contextBundle';

export const MessageType = {
    EXTRACT_PROFILE: 'EXTRACT_PROFILE',
    PROFILE_EXTRACTED: 'PROFILE_EXTRACTED',
    // Future types
    GENERATE_DRAFT: 'GENERATE_DRAFT',
    CHAT_TURN: 'CHAT_TURN',
    UPDATE_STATE: 'UPDATE_STATE',
} as const;

export type MessageType = typeof MessageType[keyof typeof MessageType];

// typed payloads
export const ExtractProfileResponseSchema = ContextBundleSchema;

// Helper type for the message bus
export interface ExtensionMessage {
    type: MessageType;
    payload?: any;
}
