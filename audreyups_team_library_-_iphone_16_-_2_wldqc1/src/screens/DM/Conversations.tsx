import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getConversationsFor } from '../services/messagesService';
import { useAuth } from '../../contexts/SimpleAuthContext'; // ✅ use auth context

const Conversations = (): JSX.Element => {
  const navigate = useNavigate();
  const { user } = useAuth(); // ✅ get current user
  const [convos, setConvos] = useState<{ with: string; lastMessage?: any }[]>([]);

  useEffect(() => {
    if (!user?.username) return setConvos([]);
    const data = getConversationsFor(user.username);
    setConvos(data as any[]);
  }, [user]);

  return (
    <main className="bg-[#500000] w-full min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[#500000]">Conversations</h2>
          <div className="text-sm text-gray-600">
            You: {user?.username || 'Not logged in'}
          </div>
        </div>

        {!user?.username && (
          <p className="mb-4">You must be logged in to view your conversations.</p>
        )}

        <div className="flex flex-col gap-3">
          {convos.map(c => (
            <div key={c.with} className="p-3 border rounded flex items-center justify-between">
              <div>
                <div className="font-bold text-[#500000]">{c.with}</div>
                <div className="text-sm text-gray-600">{c.lastMessage?.text}</div>
              </div>
              <div>
                <button
                  onClick={() => navigate(`/dm/${c.with}`)}
                  className="px-3 py-1 bg-[#500000] text-white rounded"
                >
                  Open
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Conversations;