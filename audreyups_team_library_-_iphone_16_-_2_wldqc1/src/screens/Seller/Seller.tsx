import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addPost } from '../services/postsService';
import { Post } from '../types';
import { useAuth } from '../../contexts/SimpleAuthContext';

const Seller = (): JSX.Element => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState('used');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Tech'); // ✅ new state
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

  const handleFile = (file?: File) => {
    if (!file) return;
    const MAX_SIZE_BYTES = 5 * 1024 * 1024;

    const resizeImage = (file: File, maxWidth = 1024): Promise<string> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        reader.onload = () => {
          img.onload = () => {
            const scale = Math.min(1, maxWidth / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Canvas not supported'));
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            resolve(dataUrl);
          };
          img.onerror = reject;
          img.src = reader.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    if (file.size > MAX_SIZE_BYTES) {
      resizeImage(file).then(setPhotoDataUrl).catch(() => alert('Failed to process image'));
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.username) {
      alert('You must be logged in to create a listing.');
      return;
    }

    const newPost: Post = {
      id: String(Date.now()),
      title,
      description,
      price: Number(price) || 0,
      sellerUsername: user.username,
      photo: photoDataUrl,
      type: condition,
      category, // ✅ include category
      createdAt: new Date().toISOString(),
    };

    setSubmitting(true);
    await addPost(newPost);
    setSubmitting(false);
    navigate('/buyers');
  };

  return (
    <main className="bg-[#500000] w-full min-h-screen flex items-center justify-center px-4 py-8">
      <div className="bg-white p-8 rounded max-w-md w-full">
        <div className="flex justify-end mb-4">
          <button onClick={() => navigate('/dashboard')} className="px-3 py-1 border rounded text-sm">Back to Dashboard</button>
        </div>
        <h1 className="text-2xl font-bold text-[#500000] mb-4">Create a Listing</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Item name" className="border p-2 rounded" />
          <textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="border p-2 rounded h-24" />

          <div className="flex gap-2">
            <select value={condition} onChange={(e) => setCondition(e.target.value)} className="border p-2 rounded">
              <option value="new">New</option>
              <option value="used">Used</option>
            </select>
            <input required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" type="number" className="border p-2 rounded flex-1" />
          </div>

          {/* ✅ Category Dropdown */}
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border p-2 rounded">
            <option value="Tech">Tech</option>
            <option value="Books">Books</option>
            <option value="Furniture">Furniture</option>
            <option value="Aggie Gear">Aggie Gear</option>
            <option value="Dorm Essentials">Dorm Essentials</option>
            <option value="Other">Other</option>
          </select>

          <div>
            <label className="block mb-2">Photo</label>
            <input type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0])} />
            {photoDataUrl && <img src={photoDataUrl} alt="preview" className="mt-2 max-h-40 object-contain" />}
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-[#500000] text-white rounded">{submitting ? 'Posting...' : 'Post'}</button>
            <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 border rounded">Cancel</button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Seller;