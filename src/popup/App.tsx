import { useState } from 'react';
import './popup.css'; // New styles
import { AgentChat } from '../components/AgentChat';
import { SettingsPanel } from '../components/Settings';
import { MessageType } from '../contracts/messages';
import { normalizeInstruction } from '../utils/normalization';
import type { ContextBundle } from '../contracts/contextBundle';

function App() {
  const [profileData, setProfileData] = useState<ContextBundle | null>(null);
  const [agentState, setAgentState] = useState<any>(null); // Type strictly later if needed
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExtract = async () => {
    setLoading(true);
    setError(null);
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        try {
          const response = await chrome.tabs.sendMessage(tab.id, { type: MessageType.EXTRACT_PROFILE });
          if (response) {
            setProfileData(response);
          }
        } catch (e) {
          console.error("Extraction error:", e);
          setError('Could not extract data. Please reload the page.');
        }
      }
    } else {
      // Dev mode fallback
      setProfileData({
        title: "Test User",
        metadata: { sizeBytes: 0, version: '1', collectedAt: new Date().toISOString(), provenance: 'manual-input', sourceUrl: 'http://localhost' },
        content: {
          kind: 'linkedin-profile',
          data: {
            name: 'Test User',
            headline: 'Dev Mode',
            location: 'Local',
            rawText: '',
            about: '',
            experience: [],
            education: [],
            recentActivity: []
          }
        }
      });
    }
    setLoading(false);
  };

  const handleGenerate = async () => {
    if (!profileData) return;
    setLoading(true);
    setError(null);
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
        const response = await chrome.runtime.sendMessage({
          type: MessageType.GENERATE_DRAFT,
          payload: { bundle: profileData, prefs: { goal: 'Connect', tone: 'Professional' } }
        });

        if (response.success) {
          // Initialize Agent State
          setAgentState({
            history: [],
            currentDraft: response.data.draft,
            draftVersions: [],
            updatedAt: new Date().toISOString()
          });
        } else {
          setError('Generation failed: ' + response.error);
        }
      } else {
        // Dev Mode Mock
        await new Promise(r => setTimeout(r, 1000));
        setAgentState({
          history: [],
          currentDraft: "Hi [Name],\n\nI noticed your work in [Field] and wanted to connect. I'd love to learn more about your experience at [Company].\n\nBest,\n[My Name]",
          draftVersions: [],
          updatedAt: new Date().toISOString()
        });
      }
    } catch (e) {
      setError('Error sending message: ' + (e as Error).message);
    }
    setLoading(false);
  };

  const handleChatTurn = async (text: string) => {
    if (!profileData || !agentState) return;

    const normalizedInstruction = normalizeInstruction(text);

    // Optimistic Update
    const newHistory = [
      ...agentState.history,
      { id: crypto.randomUUID(), role: 'user', content: text, timestamp: new Date().toISOString() }
    ];
    setAgentState({ ...agentState, history: newHistory });

    setLoading(true);
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
        const response = await chrome.runtime.sendMessage({
          type: MessageType.CHAT_TURN,
          payload: {
            bundle: profileData,
            state: agentState, // Send original state; backend appends the news
            instruction: normalizedInstruction,
            rawInstruction: text
          }
        });

        if (response.success && response.data.nextState) {
          setAgentState(response.data.nextState);
        } else {
          setError('Chat failed: ' + (response.error || 'Unknown error'));
        }
      } else {
        // Dev Mode Mock
        await new Promise(r => setTimeout(r, 1000));
        const mockResponse = JSON.stringify({
          draft: agentState.currentDraft + "\n\n(Updated based on: " + text + ")",
          reasoning: "Mock reasoning for dev mode.",
          changes: [],
          questions: []
        });

        setAgentState({
          ...agentState,
          history: [
            ...newHistory,
            { id: crypto.randomUUID(), role: 'assistant', content: mockResponse, timestamp: new Date().toISOString() }
          ],
          currentDraft: agentState.currentDraft + "\n\n(Updated based on: " + text + ")"
        });
      }
    } catch (e) {
      setError('Chat error: ' + (e as Error).message);
    }
    setLoading(false);
  }

  const clearState = () => {
    setProfileData(null);
    setAgentState(null);
    setError(null);
  }

  const copyDraft = () => {
    if (agentState?.currentDraft) {
      navigator.clipboard.writeText(agentState.currentDraft);
      // Optional: Show toast
    }
  }

  if (showSettings) {
    return <SettingsPanel onClose={() => setShowSettings(false)} />;
  }

  return (
    <div className="app-container">
      {/* 1. Header */}
      <header className="app-header">
        <div className="app-title">Outreach Agent</div>
        <div className="header-actions">
          {profileData && (
            <button onClick={clearState} className="icon-button" title="Reset">
              Reset
            </button>
          )}
          <button
            onClick={() => setShowSettings(true)}
            className="icon-button"
            title="Settings"
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* 2. Main Content */}
      <div className="workspace">
        {error && (
          <div className="bg-red-50 text-red-600 p-2 mx-4 mt-4 rounded text-sm border border-red-200">
            {error}
          </div>
        )}

        {!profileData ? (
          /* Empty / Start State */
          <div className="initial-view">
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '14px' }}>
              Navigate to a LinkedIn profile to get started.
            </p>
            <button
              onClick={handleExtract}
              disabled={loading}
              className="cta-button"
            >
              {loading ? 'Extracting...' : 'Generate Context'}
            </button>
          </div>
        ) : (
          /* Agent Workspace */
          <>
            {!agentState ? (
              <div className="initial-view">
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>
                  {(profileData.content as any).data?.name || "Target"}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  {(profileData.content as any).data?.headline || "No headline"}
                </p>

                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="cta-button"
                >
                  {loading ? 'Generating...' : '✨ Write First Draft'}
                </button>
              </div>
            ) : (
              /* Split View: Draft + Chat */
              <>
                {/* Draft Panel (Fixed Top) */}
                <div className="draft-panel">
                  <div className="panel-header">
                    <span className="panel-title">Current Draft</span>
                    <button onClick={copyDraft} className="icon-button" title="Copy to clipboard">
                      Copy
                    </button>
                  </div>
                  <textarea
                    className="draft-textarea"
                    value={agentState.currentDraft || ''}
                    onChange={(e) => setAgentState({ ...agentState, currentDraft: e.target.value })}
                  />
                  <div className="draft-hint">
                    Tip: Edit directly or ask the agent to verify.
                  </div>
                </div>

                {/* Chat Panel + Composer (Delegated to AgentChat) */}
                <AgentChat
                  messages={agentState.history}
                  onSendMessage={handleChatTurn}
                  loading={loading}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
