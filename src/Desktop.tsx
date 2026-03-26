import { useState, useEffect, useRef } from 'react';
import { Monitor, Terminal, Shield, Globe, Mail, FileText, LogOut } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Scenario, Difficulty, ThemeConfig, ThemeColor } from './types';
import { WindowFrame, useWindowManager } from './WindowManager';
import AntiVirusApp from './apps/AntiVirusApp';
import NetworkMapApp from './apps/NetworkMapApp';
import EmailInspectorApp from './apps/EmailInspectorApp';
import LogViewerApp from './apps/LogViewerApp';

interface DesktopProps {
  scenario: Scenario;
  difficulty: Difficulty;
  theme: ThemeColor;
  t: ThemeConfig;
  phishingRecords: any[];
  messages: { role: 'user' | 'model'; text: string }[];
  setMessages: React.Dispatch<React.SetStateAction<{ role: 'user' | 'model'; text: string }[]>>;
  onBack: () => void;
  onThemeChange: () => void;
}

const DESKTOP_APPS = [
  { id: 'terminal', label: 'SOC Terminal', icon: '🖥️', lucide: Terminal },
  { id: 'antivirus', label: 'ClamAV', icon: '🛡️', lucide: Shield },
  { id: 'network', label: 'Network Map', icon: '🌐', lucide: Globe },
  { id: 'email', label: 'Email Inspector', icon: '📧', lucide: Mail },
  { id: 'logviewer', label: 'Log Viewer', icon: '📋', lucide: FileText },
];

export default function Desktop({ scenario, difficulty, theme, t, phishingRecords, messages, setMessages, onBack, onThemeChange }: DesktopProps) {
  const wm = useWindowManager();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState(new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }));

  // Open terminal on mount
  useEffect(() => {
    wm.openWindow('terminal', `SOC Terminal — ${scenario}`, '🖥️', { width: 700, height: 420, x: 60, y: 30 });
  }, []);

  // Clock
  useEffect(() => {
    const i = setInterval(() => setClock(new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })), 30000);
    return () => clearInterval(i);
  }, []);

  // Auto-scroll terminal
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsLoading(true);
    try {
      let messageToSend = userText;
      if (messages.length === 1) {
        messageToSend = `[Contesto: Il tuo primo output stdout è stato: "${messages[0].text}"]\n\nInput terminale dell'utente: ${userText}`;
      }
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageToSend,
          history: messages,
          scenario,
          difficulty
        })
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Server error");
      }
      
      setMessages(prev => [...prev, { role: 'model', text: data.text }]);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'model', text: 'Error: API request failed. Core dumped.\\n' + error.message }]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleDesktopClick = () => {
    // Only focus terminal input if clicking empty desktop area
  };

  const openApp = (appId: string) => {
    const app = DESKTOP_APPS.find(a => a.id === appId)!;
    wm.openWindow(appId, app.label, app.icon, { width: appId === 'terminal' ? 700 : 650, height: 420 });
  };

  const renderAppContent = (appId: string) => {
    switch (appId) {
      case 'terminal':
        return (
          <div className={`h-full flex flex-col p-3 font-mono text-xs ${t.primary} cursor-text`}
            onClick={() => inputRef.current?.focus()}
          >
            <div className="flex-1 overflow-auto">
              {messages.map((msg, idx) => (
                <div key={idx} className="mb-3">
                  {msg.role === 'user' ? (
                    <div className="flex items-start gap-2">
                      <span className={`font-bold ${t.primaryBright} shrink-0`}>root@soc-simulator:~#</span>
                      <span className={`break-words whitespace-pre-wrap ${t.primary}`}>{msg.text}</span>
                    </div>
                  ) : (
                    <div className="mt-1">
                      <div className={`markdown-body break-words w-full ${t.prose}`}>
                        <ReactMarkdown components={{
                          a: ({ node, href, ...props }) => <span {...props} className="underline decoration-1 underline-offset-4 hover:opacity-70 font-bold break-all cursor-default" title={href || ''} />,
                          strong: ({ node, ...props }) => <strong {...props} className={`font-bold ${t.primaryBright}`} />,
                          p: ({ node, ...props }) => <p {...props} className="m-0 mb-2 block" />
                        }}>
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {isLoading && <div className={`animate-pulse ${t.primaryDim}`}>Executing command sequence...</div>}
              {!isLoading && (
                <form onSubmit={handleSend} className="flex items-center gap-2 mt-1">
                  <span className={`font-bold ${t.primaryBright} shrink-0`}>root@soc-simulator:~#</span>
                  <input ref={inputRef} type="text" value={input}
                    onChange={e => setInput(e.target.value)}
                    className={`flex-1 bg-transparent border-none p-0 focus:outline-none focus:ring-0 ${t.primary} font-mono w-full min-w-0`}
                    autoFocus autoComplete="off" spellCheck={false} />
                </form>
              )}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          </div>
        );
      case 'antivirus': return <AntiVirusApp t={t} scenario={scenario} />;
      case 'network': return <NetworkMapApp t={t} scenario={scenario} />;
      case 'email': return <EmailInspectorApp t={t} scenario={scenario} phishingRecords={phishingRecords} />;
      case 'logviewer': return <LogViewerApp t={t} scenario={scenario} />;
      default: return null;
    }
  };

  return (
    <div className={`h-screen w-screen ${t.bgApp} flex flex-col overflow-hidden font-mono select-none`}>
      {/* Desktop Area */}
      <div className="flex-1 relative desktop-grid-bg" onClick={handleDesktopClick}>
        {/* Desktop Icons */}
        <div className="absolute top-4 left-4 flex flex-col gap-4 z-[5]">
          {DESKTOP_APPS.map(app => (
            <button
              key={app.id}
              onDoubleClick={() => openApp(app.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer group w-20`}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{app.icon}</span>
              <span className={`text-[10px] text-white bg-black/40 backdrop-blur-sm px-1.5 py-0.5 rounded text-center leading-tight shadow-sm`}>{app.label}</span>
            </button>
          ))}
        </div>

        {/* Windows */}
        {wm.windows.map(win => (
          <WindowFrame
            key={win.id} win={win} t={t}
            onClose={wm.closeWindow} onMinimize={wm.minimizeWindow}
            onMaximize={wm.maximizeWindow} onFocus={wm.focusWindow}
            onMove={wm.moveWindow} onResize={wm.resizeWindow}
          >
            {renderAppContent(win.id)}
          </WindowFrame>
        ))}
      </div>

      {/* Taskbar */}
      <div className={`h-11 ${t.bgHeader} border-t ${t.border} flex items-center px-2 gap-2 shrink-0 taskbar-blur z-[9999]`}>
        {/* Start Button / Back */}
        <button
          onClick={onBack}
          className={`flex items-center gap-1.5 px-3 py-1 rounded ${t.primaryBright} hover:bg-white/10 transition-colors cursor-pointer text-xs font-bold`}
        >
          <LogOut className="w-3.5 h-3.5" />
          Menu
        </button>

        <div className={`w-px h-6 ${t.border}`} />

        {/* Open Windows */}
        <div className="flex-1 flex items-center gap-1 overflow-x-auto">
          {wm.windows.map(win => (
            <button
              key={win.id}
              onClick={() => {
                if (win.isMinimized) {
                  wm.minimizeWindow(win.id); // toggles back
                  wm.openWindow(win.id, win.title, win.icon);
                } else {
                  wm.focusWindow(win.id);
                }
              }}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] cursor-pointer transition-colors ${
                win.isMinimized ? `${t.primaryDim} hover:bg-white/5` : `${t.primaryBright} bg-white/5`
              }`}
            >
              <span className="text-xs">{win.icon}</span>
              <span className="truncate max-w-[100px]">{win.title}</span>
            </button>
          ))}
        </div>

        <div className={`w-px h-6 ${t.border}`} />

        {/* Theme Switcher */}
        <button
          onClick={onThemeChange}
          className={`w-4 h-4 rounded-full ${t.glow} hover:bg-white transition-colors cursor-pointer opacity-80 hover:opacity-100 border border-black shadow-[0_0_6px_currentColor]`}
          title="Cambia tema"
        />

        {/* Clock */}
        <span className={`text-xs ${t.primaryDim} ml-2 font-bold tabular-nums`}>{clock}</span>
      </div>
    </div>
  );
}
