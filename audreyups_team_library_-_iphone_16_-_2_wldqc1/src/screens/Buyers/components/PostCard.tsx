import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Post } from '../../types';

interface PostCardProps {
  post: Post;
  onClick?: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onClick }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    navigate(`/buyers/${post.id}`);
  };

  return (
    <div className="bg-white border rounded-lg p-4 mb-4 cursor-pointer" onClick={handleClick}>
      {post.photo && (
        <img
          src={post.photo}
          alt={post.title}
          className="w-full h-48 object-cover rounded mb-3"
        />
      )}
      <h2 className="font-bold text-xl text-[#500000]">{post.title}</h2>
      <p className="text-gray-700">{post.description}</p>
      <p className="text-lg font-semibold">${post.price}</p>

      {/* ✅ Category Tag */}
      <div className="mt-2">
        <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-1 rounded-full">
          {post.category}
        </span>
      </div>

      {/* Seller Info */}
      <div className="mt-2 text-sm">
        Seller:{' '}
        <a
          className="text-blue-600 underline"
          href="#"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/dm/${post.sellerUsername}`);
          }}
        >
          {post.sellerUsername}
        </a>
      </div>
    </div>
  );
};

export default PostCard;