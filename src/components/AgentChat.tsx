import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../contracts/agentState';

interface AgentChatProps {
    messages: ChatMessage[];
    onSendMessage: (text: string) => void;
    loading: boolean;
}

export const AgentChat: React.FC<AgentChatProps> = ({ messages, onSendMessage, loading }) => {
    const [input, setInput] = useState('');
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const handleSend = () => {
        if (!input.trim() || loading) return;
        onSendMessage(input);
        setInput('');
    };

    return (
        <>
            {/* Chat History Panel */}
            <div className="chat-panel">
                {messages.length === 0 && (
                    <div className="empty-state">
                        No messages yet. Start by asking for changes!
                    </div>
                )}
                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={`chat-bubble ${m.role === 'user' ? 'user' : 'assistant'}`}
                    >
                        {(() => {
                            try {
                                if (m.role === 'assistant' && m.content.trim().startsWith('{')) {
                                    const parsed = JSON.parse(m.content);
                                    if (parsed.draft) {
                                        return (
                                            <div>
                                                <div style={{ whiteSpace: 'pre-wrap' }}>{parsed.draft}</div>
                                                {parsed.reasoning && (
                                                    <div className="bubble-reasoning">
                                                        <span className="reasoning-label">Thinking:</span>
                                                        {parsed.reasoning}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }
                                }
                                return <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>;
                            } catch (e) {
                                return <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>;
                            }
                        })()}
                    </div>
                ))}

                {loading && (
                    <div className="chat-bubble assistant">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="loading-indicator" style={{ width: '12px', height: '12px', border: '2px solid #ccc', borderBottomColor: 'transparent' }}></div>
                            <span style={{ fontSize: '12px', color: '#6b7280' }}>Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            {/* Composer */}
            <div className="composer">
                <input
                    className="composer-input"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    placeholder={loading ? "Waiting..." : "Make it shorter, add a question..."}
                    disabled={loading}
                />
                <button
                    onClick={handleSend}
                    disabled={loading || !input.trim()}
                    className="send-button"
                >
                    {loading ? <div className="loading-indicator"></div> : "Send"}
                </button>
            </div>
        </>
    );
};
