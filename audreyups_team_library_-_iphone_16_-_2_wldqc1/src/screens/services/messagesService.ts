// lightweight id generator to avoid adding external dependency in the demo
const uuidv4 = (): string => {
  return 'xxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export interface Message {
  id: string;
  from: string;
  to: string;
  text: string;
  createdAt: string;
}

const STORAGE_KEY = 'dm_conversations_v1';

const readStore = (): Message[] => {
  try {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Message[];
    }
  } catch (e) {
    // ignore
  }
  return [];
};

const writeStore = (msgs: Message[]) => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs));
    }
  } catch (e) {
    // ignore
  }
};

export const getConversation = (userA: string, userB: string): Message[] => {
  const all = readStore();
  return all.filter(m => (m.from === userA && m.to === userB) || (m.from === userB && m.to === userA)).sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
};

export const getConversationsFor = (username: string): { with: string; lastMessage?: Message }[] => {
  const all = readStore();
  const map = new Map<string, Message>();
  all.forEach(m => {
    const other = m.from === username ? m.to : (m.to === username ? m.from : null);
    if (other) {
      const existing = map.get(other);
      if (!existing || new Date(m.createdAt) > new Date(existing.createdAt)) map.set(other, m);
    }
  });
  return Array.from(map.entries()).map(([withUser, lastMessage]) => ({ with: withUser, lastMessage }));
};

export const sendMessage = (from: string, to: string, text: string): Message => {
  const msg: Message = { id: uuidv4(), from, to, text, createdAt: new Date().toISOString() };
  const all = readStore();
  all.push(msg);
  writeStore(all);
  return msg;
};

export const clearAllMessages = () => { writeStore([]); };

export default { getConversation, sendMessage, getConversationsFor, clearAllMessages };
