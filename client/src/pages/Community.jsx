import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Heart } from 'lucide-react';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || 'http://localhost:4000';

const Community = () => {
  const [creations, setCreations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useAuth();
  const { user } = useUser();

  // Fetch published creations on component mount
  useEffect(() => {
    const fetchCreations = async () => {
      try {
        setLoading(true);
        const token = await getToken();
        const { data } = await axios.get('/api/user/get-published-creations', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (data.success) {
          setCreations(data.creations);
        } else {
          toast.error(data.message || 'Failed to fetch creations');
        }
      } catch (error) {
        console.error('Fetch creations error:', error);
        toast.error(error.response?.data?.message || error.message);
      }
      setLoading(false);
    };

    fetchCreations();
  }, [getToken]);

  // Toggle like for a creation
  const toggleLike = async (id) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        '/api/user/toggle-like-creations',
        { id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        // Update the likes locally
        setCreations(prev =>
          prev.map(item => {
            if (item.id === id) {
              const updatedLikes = data.liked
                ? [...(item.likes || []), user.id]
                : (item.likes || []).filter(uid => uid !== user.id);
              return { ...item, likes: updatedLikes };
            }
            return item;
          })
        );
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error('Toggle like error:', error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <div className='h-full overflow-y-scroll p-6 flex flex-col gap-4 text-slate-700'>
      {/* Header */}
      <div className='w-full p-4 bg-white rounded-lg border border-gray-200'>
        <h1 className='text-xl font-semibold'>Community Creations</h1>
        <p className='text-sm text-gray-500'>
          Browse publicly shared creations from our community.
        </p>
      </div>

      {/* Grid of creations */}
      <div className='w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4'>
        {loading ? (
          <div className="flex justify-center items-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : creations.length === 0 ? (
          <div className="col-span-full text-center p-8 text-gray-500">
            No public creations yet.
          </div>
        ) : (
          creations.map((c) => (
            <div 
              key={c.id} 
              className='p-4 bg-white rounded-lg border border-gray-200 flex flex-col'
            >
              {/* Display image or text */}
              {c.type === 'image' ? (
                <div className='relative group overflow-hidden rounded-md mb-2 h-64'>
                  <img 
                    src={c.content} 
                    alt={c.prompt || 'Generated image'} 
                    className='w-full h-full object-cover transition-transform duration-300 group-hover:scale-105' 
                  />
                  
                  {/* Hover overlay with prompt at bottom */}
                  <div className='absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
                    {/* Prompt text at bottom */}
                    <div className='absolute bottom-0 left-0 right-0 p-4'>
                      <p className='text-white text-sm font-medium leading-relaxed'>
                        {c.prompt || 'No prompt available'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Like button - always visible, positioned at bottom right */}
                  <div className='absolute bottom-3 right-3'>
                    <div className='flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full'>
                      <Heart
                        onClick={() => toggleLike(c.id)}
                        className={`w-4 h-4 cursor-pointer transition-colors ${
                          (c.likes || []).includes(user?.id) 
                            ? 'text-red-500 fill-red-500' 
                            : 'text-white hover:text-red-400'
                        }`}
                      />
                      <span className='text-white text-xs'>{(c.likes || []).length}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className='overflow-hidden mb-2'>
                  <p className='text-gray-700 text-sm font-medium mb-1'>
                    {c.prompt}
                  </p>
                  <p className='text-gray-600 text-sm'>
                    {c.content && c.content.length > 100 
                      ? c.content.substring(0, 100) + '...' 
                      : c.content}
                  </p>
                  
                  {/* Like button for text content */}
                  <div className='mt-3 flex items-center justify-start'>
                    <div className='flex items-center gap-1'>
                      <Heart
                        onClick={() => toggleLike(c.id)}
                        className={`w-5 h-5 cursor-pointer transition-colors ${
                          (c.likes || []).includes(user?.id) 
                            ? 'text-red-500 fill-red-500' 
                            : 'text-gray-500 hover:text-red-400'
                        }`}
                      />
                      <span className='text-sm'>{(c.likes || []).length}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Community;