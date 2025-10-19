import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getConversation, sendMessage, Message } from '../services/messagesService';

// For demo: current user will be taken from a prompt or persisted username in localStorage
const CURRENT_USER_KEY = 'demo_current_user';

const DM = (): JSX.Element => {
  const { seller } = useParams<{ seller: string }>();
  const other = seller || '';
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<string>(() => {
    try { return localStorage.getItem(CURRENT_USER_KEY) || ''; } catch { return ''; }
  });
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const listRef = useRef<HTMLDivElement | null>(null);

  const load = () => {
    if (!currentUser || !other) return setMessages([]);
    const conv = getConversation(currentUser, other);
    setMessages(conv);
    setTimeout(() => scrollToBottom(), 50);
  };

  useEffect(() => { load(); }, [currentUser, other]);

  const setUser = () => {
    const name = prompt('Enter your username for demo DMs', currentUser || '');
    if (name) {
      try { localStorage.setItem(CURRENT_USER_KEY, name); } catch {}
      setCurrentUser(name);
    }
  };

  const handleSend = () => {
    if (!messageText.trim()) return;
    if (!currentUser) { alert('Please set your username first'); return; }
    sendMessage(currentUser, other, messageText.trim());
    setMessageText('');
    load();
  };

  const scrollToBottom = () => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  };

  return (
    <main className="bg-[#500000] w-full min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded p-4 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/conversations')} className="px-3 py-1 border rounded">Back</button>
            <h2 className="text-xl font-bold text-[#500000]">Chat with {other}</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={setUser} className="px-3 py-1 border rounded">Set Me</button>
            <div className="text-sm text-gray-600">You: {currentUser || 'not set'}</div>
          </div>
        </div>

        <div ref={listRef} className="flex-1 overflow-auto p-2 border rounded mb-4" style={{height: '50vh'}}>
          {messages.map(m => (
            <div key={m.id} className={`mb-2 p-2 rounded ${m.from === currentUser ? 'bg-[#500000] text-white self-end' : 'bg-gray-100 text-black self-start'}`}>
              <div className="text-xs text-gray-600">{m.from} • {new Date(m.createdAt).toLocaleString()}</div>
              <div>{m.text}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input value={messageText} onChange={(e) => setMessageText(e.target.value)} className="flex-1 border p-2 rounded" placeholder={currentUser ? `Message ${other}` : 'Set your username to message'} />
          <button onClick={handleSend} className="px-4 py-2 bg-[#500000] text-white rounded">Send</button>
        </div>
      </div>
    </main>
  );
};

export default DM;
