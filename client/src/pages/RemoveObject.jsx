import { Scissors, Sparkles } from 'lucide-react';
import React, { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '@clerk/clerk-react'

const RemoveObject = () => {

  // const [input, setInput] = useState('');
  const [object, setObject] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState('');
  const { getToken } = useAuth();

  const onSubmitHandler = async(e) => {
    e.preventDefault();
    try {
      if (!imageFile) {
        toast.error('Please upload an image');
        return;
      }
      if (!object.trim()) {
        toast.error('Please describe a single object to remove');
        return;
      }

      setLoading(true);
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('object', object.trim());

      const token = await getToken();
      const { data } = await axios.post(
        '/api/ai/remove-image-object',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (data?.success) {
        setResultUrl(data.content || '');
        toast.success('Object removed');
      } else {
        toast.error(data?.message || 'Failed to process image');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4
    text-slate-700'>

    {/* left column  */}
    <form onSubmit={onSubmitHandler} className='w-full max-w-lg p-4 bg-white rounded-lg border
     border-gray-200'>
     <div className='flex items-center gap-4'>
       <Sparkles className='w-6 text-[#4A7AFF]'/>
       <h1 className='text-xl font-semibold'>Object Removal</h1>
     </div>
     <p className='mt-6 text-sm font-medium'>Upload image</p>

     <input type="file" accept='image/*'
      className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300 text-gray-600'
      placeholder='The future of artificial intelligence is..'
      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
      required />

      <p className='mt-6 text-sm font-medium'>Describe object name to remove</p>

    <textarea onChange={(e) =>setObject(e.target.value)} value={object} rows={4} className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300'
      placeholder='e.g., watch or spoon, Only single object name'
      required />


     <button disabled={loading} className={`flex w-full justify-center items-center gap-3 bg-gradient-to-r from-[#417DF6] to-[#8E37EB] text-white
       px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}>
       <Scissors className='w-5'/>
       {loading ? 'Processing...' : 'Remove object'}
     </button>

    </form>

    {/* right column  */}
     <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col 
      border border-gray-200 min-h-96 max-h-[600px]'>

        <div className='flex items-center gap-3'>
           <Scissors className='w-5 h-5 text-[#4A7AFF]'/>
           <h1 className='text-xl font-semibold'>Processed Image</h1>
        </div>

        <div className='flex flex-1 justify-center items-center'>
          {resultUrl ? (
            <img src={resultUrl} alt='Processed' className='max-h-[520px] rounded-md' />
          ) : (
            <div className='text-sm flex flex-col items-center gap-5 text-gray-400'>
              <Scissors className='w-9 h-9'/>
              <p>Upload an image and click "Remove object" to get started</p>
            </div>
          )}
        </div>
       
     </div>
    </div>
  )
}

export default RemoveObject