import { useParams, useNavigate } from 'react-router-dom';
import usePosts from '../hooks/usePosts';
import { Post } from '../types';

export const BuyerDetails = (): JSX.Element => {
  const { postId } = useParams<{ postId?: string }>();
  const navigate = useNavigate();
  const { posts } = usePosts();

  if (!postId) {
    return <div className="text-center text-red-500">Post ID missing</div>;
  }

  const post = posts?.find((p: Post) => String(p.id) === postId);

  if (!post) {
    return <div className="text-center text-red-500">Post not found</div>;
  }

  const recentPosts = posts?.filter((p: Post) => String(p.id) !== postId) || [];

  return (
    <div className="p-8 flex flex-col md:flex-row gap-8">
      <div className="flex-1">
        {post.photo && (
          <img
            src={post.photo}
            alt={post.title}
            className="w-full max-h-96 object-cover rounded mb-4"
          />
        )}
        <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
        <p className="text-lg mb-4">{post.description}</p>
        <p className="text-xl font-semibold mb-2">Price: ${post.price}</p>
        <p className="text-md">Type: {post.type}</p>
        <p className="text-md mb-2">
          Category:{' '}
          <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-1 rounded-full">
            {post.category}
          </span>
        </p>
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/dm/${encodeURIComponent(post.sellerUsername)}`)}
            className="px-6 py-3 bg-green-600 text-white rounded-full"
          >
            Contact Seller
          </button>

          <button
            type="button"
            onClick={() => navigate('/buyers')}
            className="px-6 py-3 bg-[#500000] text-white rounded-full"
          >
            Back to Listings
          </button>
        </div>
      </div>

      <aside className="w-full md:w-80">
        <h2 className="text-lg font-semibold mb-3">Recent Posts</h2>
        <div className="max-h-96 overflow-y-auto space-y-3">
          {recentPosts.map((rp: Post) => (
            <div
              key={rp.id}
              className="p-3 border rounded bg-white cursor-pointer"
              onClick={() => navigate(`/buyers/${rp.id}`)}
            >
              <div className="font-semibold text-[#500000]">{rp.title}</div>
              <div className="text-sm text-gray-600">${rp.price}</div>
              <div className="mt-1 text-xs text-yellow-800 bg-yellow-100 inline-block px-2 py-1 rounded-full">
                {rp.category}
              </div>
            </div>
          ))}
          {recentPosts.length === 0 && (
            <div className="text-sm text-gray-500">No recent posts</div>
          )}
        </div>
      </aside>
    </div>
  );
};

export default BuyerDetails;