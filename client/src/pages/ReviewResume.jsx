import { FileText, Sparkles } from 'lucide-react';
import React, { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '@clerk/clerk-react';
import Markdown from 'react-markdown';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || 'http://localhost:4000'

const ReviewResume = () => {
  const [input, setInput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  
  const {getToken} = useAuth();

  const onSubmitHandler = async(e) => {
    e.preventDefault();
    
    if (!input) {
      toast.error('Please select a PDF resume file');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('resume', input); // Make sure this matches backend expectation

      console.log('Sending resume review request...'); // Debug log

      const {data} = await axios.post('/api/ai/resume-review', // Fixed route
        formData,
        {
          headers: {
            Authorization: `Bearer ${await getToken()}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      console.log('Response:', data); // Debug log

      if(data.success){
        setContent(data.content);
        toast.success('Resume reviewed successfully!');
      } else {
        toast.error(data.message || 'Failed to review resume');
      }

    } catch (error) {
      console.error('Frontend error:', error);
      const message = error?.response?.data?.message || error?.message || 'Request failed';
      toast.error(message);
    }
    setLoading(false);
  }

  return (
    <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700'>

      {/* left column  */}
      <form onSubmit={onSubmitHandler} className='w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200'>
        <div className='flex items-center gap-4'>
          <Sparkles className='w-6 text-[#00DA83]'/>
          <h1 className='text-xl font-semibold'>Resume Review</h1>
        </div>
        <p className='mt-6 text-sm font-medium'>Upload Resume</p>

        <input 
          onChange={(e) => setInput(e.target.files[0])}  
          type="file" 
          accept='.pdf,application/pdf'
          className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300 text-gray-600'
          required 
        />

        <p className='text-xs text-gray-500 font-light mt-1'>Supports PDF resume only (max 5MB).</p> 

        <button 
          disabled={loading}
          className='flex w-full justify-center items-center gap-3 bg-gradient-to-r from-[#00AD83] to-[#009BB3] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer disabled:opacity-50'
        >
          {loading ? (
            <span className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin'></span>
          ) : (
            <FileText className='w-5'/>
          )}
          Review Resume
        </button>

      </form>

      {/* right column  */}
      <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96 max-h-[600px]'>

        <div className='flex items-center gap-3'>
          <FileText className='w-5 h-5 text-[#00DA83]'/>
          <h1 className='text-xl font-semibold'>Analysis Results</h1>
        </div>

        {!content ? (
          <div className='flex flex-1 justify-center items-center'>
            <div className='text-sm flex flex-col items-center gap-5 text-gray-400'>
              <FileText className='w-9 h-9'/>
              <p>Upload a resume and click "Review Resume" to get started</p>
            </div>
          </div>
        ) : (
          <div className='mt-3 h-full overflow-y-scroll text-sm text-slate-600'>
            <div className='prose prose-sm max-w-none'>
              <Markdown>
                {content}
              </Markdown>
            </div>
          </div>
        )}
      </div>
    </div>  
  )
}

export default ReviewResume