import React from 'react';
import { useParams } from 'react-router-dom';
import { usePosts } from '../../hooks/usePosts';

export const BuyerDetails = (): JSX.Element => {
  const { postId } = useParams<{ postId: string }>();
  const { posts } = usePosts();
  const post = posts.find((p) => p.id === postId);

  if (!post) {
    return <div className="text-center text-red-500">Post not found</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
      <p className="text-lg mb-4">{post.description}</p>
      <p className="text-xl font-semibold mb-2">Price: ${post.price}</p>
      <p className="text-md">Type: {post.type}</p>
      <button className="mt-6 px-6 py-3 bg-[#500000] text-white rounded-full">
        Back to Listings
      </button>
    </div>
  );
};

export default BuyerDetails;