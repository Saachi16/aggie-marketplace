import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getConversationsFor } from '../services/messagesService';

const CURRENT_USER_KEY = 'demo_current_user';

const Conversations = (): JSX.Element => {
  const navigate = useNavigate();
  const [username, setUsername] = useState<string>(() => { try { return localStorage.getItem(CURRENT_USER_KEY) || ''; } catch { return ''; } });
  const [convos, setConvos] = useState<{ with: string; lastMessage?: any }[]>([]);

  const load = () => {
    if (!username) return setConvos([]);
    const data = getConversationsFor(username);
    setConvos(data as any[]);
  };

  useEffect(() => { load(); }, [username]);

  const setUser = () => {
    const name = prompt('Enter your username for demo DMs', username || '');
    if (name) { try { localStorage.setItem(CURRENT_USER_KEY, name); } catch {} setUsername(name); }
  };

  return (
    <main className="bg-[#500000] w-full min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[#500000]">Conversations</h2>
          <div className="flex gap-2">
            <button onClick={setUser} className="px-3 py-1 border rounded">Set Me</button>
            <div className="text-sm text-gray-600">You: {username || 'not set'}</div>
          </div>
        </div>

        {(!username) && <p className="mb-4">Set your username to view conversations.</p>}

        <div className="flex flex-col gap-3">
          {convos.map(c => (
            <div key={c.with} className="p-3 border rounded flex items-center justify-between">
              <div>
                <div className="font-bold text-[#500000]">{c.with}</div>
                <div className="text-sm text-gray-600">{c.lastMessage?.text}</div>
              </div>
              <div>
                <button onClick={() => navigate(`/dm/${c.with}`)} className="px-3 py-1 bg-[#500000] text-white rounded">Open</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Conversations;
