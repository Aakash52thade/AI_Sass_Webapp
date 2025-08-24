import React from 'react'
import { PricingTable } from '@clerk/clerk-react'

const Plan = () => {
  return (
    <div className='py-16 px-4 max-w-7xl mx-auto'>
        <div className='text-center mb-16'>
            <h2 className='text-slate-700 text-[42px] font-semibold mb-4'>
                Choose Your Plan
            </h2>
            <p className='text-gray-500 max-w-lg mx-auto text-lg'>
                Start for free and scale up as you grow. 
                Find the perfect plan for your content creation needs.
            </p>
        </div>

        <div className='flex justify-center'>
            <div className='w-full max-w-4xl'>
                <PricingTable />
            </div>
        </div>
    </div>
  )
}

export default Plan