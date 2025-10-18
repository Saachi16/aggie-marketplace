import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchPosts, deletePost } from '../services/postsService';
import { Post } from '../types';

// NOTE: This simple implementation uses a username prompt to determine
// the "current user" for demo/dev purposes. In a real app you'd use
// authentication state.
const MyListings = (): JSX.Element => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState<string>('');

  const load = async () => {
    setLoading(true);
    const all = await fetchPosts();
    setPosts(all);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this listing? This removes it for everyone.')) return;
    await deletePost(id);
    await load();
  };

  const myPosts = username ? posts.filter(p => p.sellerUsername === username) : [];

  return (
    <main className="bg-[#500000] w-full min-h-screen flex items-center justify-start p-8">
      <div className="w-full max-w-3xl bg-white p-6 rounded">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-[#500000]">My Listings</h2>
          <div className="flex gap-2">
            <button onClick={() => navigate('/dashboard')} className="px-3 py-1 bg-[#500000] text-white rounded">Back</button>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-600">Enter your username to view your listings</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" className="mt-2 border p-2 rounded w-full" />
        </div>

        {loading && <p>Loading...</p>}

        {!loading && username && myPosts.length === 0 && <p>No listings found for {username}.</p>}

        <div className="flex flex-col gap-4">
          {myPosts.map(post => (
            <div key={post.id} className="p-4 border rounded flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg">{post.title}</h3>
                <p className="text-sm text-gray-700">{post.description}</p>
                <p className="text-sm font-semibold mt-2">${post.price}</p>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => navigate(`/buyers/${post.id}`)} className="px-3 py-1 border rounded">View</button>
                <button onClick={() => handleDelete(post.id)} className="px-3 py-1 bg-red-600 text-white rounded">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default MyListings;
