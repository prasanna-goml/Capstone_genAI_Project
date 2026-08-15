import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Chat } from './components/Chat';
import { KnowledgeTopics } from './components/KnowledgeTopics';
import { DocumentModal } from './components/DocumentModal';
import { MessageType, HealthStatus, TopicItem } from './types';
import { checkHealth, fetchTopics, sendChatMessage } from './api';

export const App: React.FC = () => {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [topics, setTopics] = useState<TopicItem[]>([]);
  const [isTopicsOpen, setIsTopicsOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);

  // Load health & topics on startup
  const loadInitialData = async () => {
    try {
      const [healthData, topicsData] = await Promise.all([
        checkHealth(),
        fetchTopics()
      ]);
      setHealth(healthData);
      setTopics(topicsData);
    } catch (err: any) {
      console.error('Failed to load initial data:', err);
    }
  };

  useEffect(() => {
    loadInitialData();
    const interval = setInterval(loadInitialData, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    setError(null);
    const userMsgId = `msg-${Date.now()}`;
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newUserMessage: MessageType = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: currentTime
    };

    // Update conversation feed with user question
    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      // Build conversation history format for API
      const historyPayload = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await sendChatMessage(text, historyPayload);

      const assistantMsg: MessageType = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: res.answer,
        sources: res.sources,
        tools_used: res.tools_used,
        processing_time_ms: res.processing_time_ms,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages([...updatedMessages, assistantMsg]);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to IT Helpdesk server.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-600 selection:text-white">
      
      {/* Background ambient lighting effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-blue-600/10 blur-[120px]"></div>
        <div className="absolute top-[40%] -right-[10%] w-[45vw] h-[45vw] rounded-full bg-indigo-600/10 blur-[140px]"></div>
        <div className="absolute -bottom-[20%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-cyan-600/10 blur-[130px]"></div>
      </div>

      {/* Top Navigation */}
      <Header
        health={health}
        onRefreshHealth={loadInitialData}
        onOpenTopics={() => setIsTopicsOpen(true)}
        topicsCount={topics.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        <Chat
          messages={messages}
          onSendMessage={handleSendMessage}
          onClearChat={handleClearChat}
          loading={loading}
          onOpenDocument={(doc) => setSelectedDocument(doc)}
          error={error}
        />
      </main>

      {/* Knowledge Base Sidebar Drawer */}
      <KnowledgeTopics
        topics={topics}
        onOpenDocument={(doc) => setSelectedDocument(doc)}
        onAskTopic={(query) => handleSendMessage(query)}
        isOpen={isTopicsOpen}
        onClose={() => setIsTopicsOpen(false)}
      />

      {/* Document Content Modal */}
      <DocumentModal
        documentName={selectedDocument}
        onClose={() => setSelectedDocument(null)}
      />

    </div>
  );
};

export default App;
