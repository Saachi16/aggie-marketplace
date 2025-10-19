import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchPosts, deletePost } from '../services/postsService';
import { Post } from '../types';
import { useAuth } from '../../contexts/SimpleAuthContext'; // ✅ import auth context

const MyListings = (): JSX.Element => {
  const navigate = useNavigate();
  const { user } = useAuth(); // ✅ get current user
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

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

  const myPosts = user ? posts.filter(p => p.sellerUsername === user.username) : [];

  return (
    <main className="bg-[#500000] w-full min-h-screen flex items-center justify-start p-8">
      <div className="w-full max-w-3xl bg-white p-6 rounded">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-[#500000]">My Listings</h2>
          <div className="flex gap-2">
            <button onClick={() => navigate('/dashboard')} className="px-3 py-1 bg-[#500000] text-white rounded">Back</button>
          </div>
        </div>

        {loading && <p>Loading...</p>}

        {!loading && user && myPosts.length === 0 && (
          <p>No listings found for <strong>{user.username}</strong>.</p>
        )}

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