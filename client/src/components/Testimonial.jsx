

import React from 'react';
import { dummyTestimonialData, assets } from '../assets/assets';

const Testimonial = () => {
  return (
    <div className="py-16 px-4 max-w-7xl mx-auto">
      <div className='text-center mb-16'>
        <h2 className='text-slate-700 text-[42px] font-semibold mb-4'>Loved by Creators</h2>
        <p className='text-gray-500 max-w-lg mx-auto text-lg'>Don't just take our word for it. Here's what our users are saying.</p>
      </div>
      
      <div className="flex flex-wrap items-center justify-center gap-8 font-poppins">
        {dummyTestimonialData.map((testimonial, i) => (
          <div key={i} className="max-w-80 bg-black text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="relative overflow-hidden rounded-t-2xl">
              <img
                src={
                  i === 0
                    ? 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=600'
                    : i === 1
                    ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=600'
                    : 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=600&h=600&auto=format&fit=crop'
                }
                alt=""
                className="h-[270px] w-full hover:scale-105 transition-all duration-300 object-cover object-top"
              />
              <div className="absolute bottom-0 z-10 h-60 w-full bg-gradient-to-t pointer-events-none from-black to-transparent"></div>
            </div>
            <div className="px-6 py-6">
              <p className="font-medium border-b border-gray-600 pb-4 text-lg leading-relaxed">
                "Radiant made undercutting all of our competitors an absolute breeze."
              </p>
              <div className="mt-4 flex items-center gap-1 mb-2">
                {[...Array(5)].map((_, index) => (
                  <img
                    key={index}
                    src={index < testimonial.rating ? assets.star_icon : assets.star_dull_icon}
                    alt={index < testimonial.rating ? 'filled star' : 'empty star'}
                    className="w-6 h-6 brightness-200 drop-shadow-sm"
                  />
                ))}
              </div>
              <p className="text-lg font-semibold">— {testimonial.name}</p>
              <p className="text-sm font-medium bg-gradient-to-r from-[#8B5CF6] via-[#E0724A] to-[#9938CA] text-transparent bg-clip-text">
                {testimonial.title}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Testimonial;
