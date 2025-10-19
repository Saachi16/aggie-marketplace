import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Post } from '../../../types';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/buyers/${post.id}`);
  };

  return (
    <div className="border rounded-lg p-4 mb-4 cursor-pointer" onClick={handleClick}>
      <h2 className="font-bold text-xl">{post.title}</h2>
      <p className="text-gray-700">{post.description}</p>
      <p className="text-lg font-semibold">${post.price}</p>
    </div>
  );
};

export default PostCard;