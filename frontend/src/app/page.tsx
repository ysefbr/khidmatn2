import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative bg-white overflow-hidden flex-1">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32 h-full flex items-center mt-10 lg:mt-24">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Professional home</span>{' '}
                  <span className="block text-blue-600 xl:inline">services on demand</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Find trusted plumbers, electricians, cleaners, and more in your city. Quick, reliable, and verified Tunisian professionals at your doorstep.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Link href="/services" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 md:py-4 md:text-lg md:px-10 transition-colors">
                      Find a Service
                    </Link>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link href="/register" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 md:py-4 md:text-lg md:px-10 transition-colors">
                      Join as a Worker
                    </Link>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
          {/* Aesthetic colored gradient block instead of image since we don't have one */}
          <div className="h-56 w-full sm:h-72 md:h-96 lg:w-full lg:h-full bg-gradient-to-br from-blue-400 to-indigo-600 rounded-bl-[100px] shadow-2xl flex items-center justify-center">
            <h2 className="text-4xl font-bold text-white shadow-sm italic opacity-90 p-10 text-center">
              Khidma.tn - Quality you can trust
            </h2>
          </div>
        </div>
      </div>

      {/* Featured Categories */}
      <div className="bg-gray-50 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="sm:text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Popular Categories</h2>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 sm:mx-auto">
              Choose from our most requested home services.
            </p>
          </div>

          <div className="mt-10">
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4">
              {[
                { name: 'Plumbing', icon: '🔧', color: 'bg-blue-100 text-blue-600' },
                { name: 'Electrical', icon: '⚡', color: 'bg-yellow-100 text-yellow-600' },
                { name: 'Cleaning', icon: '🧹', color: 'bg-green-100 text-green-600' },
                { name: 'AC & Heating', icon: '❄️', color: 'bg-teal-100 text-teal-600' },
                { name: 'Painting', icon: '🎨', color: 'bg-purple-100 text-purple-600' },
                { name: 'Carpentry', icon: '🪚', color: 'bg-orange-100 text-orange-600' },
                { name: 'Gardening', icon: '🌿', color: 'bg-lime-100 text-lime-600' },
                { name: 'Moving', icon: '📦', color: 'bg-emerald-100 text-emerald-600' },
              ].map((category) => (
                <div key={category.name} className="pt-6">
                  <div className="flow-root bg-white rounded-xl shadow-md px-6 pb-8 h-full hover:shadow-lg transition-transform hover:-translate-y-1 cursor-pointer border border-gray-100">
                    <div className="-mt-6">
                      <div>
                        <span className={`inline-flex items-center justify-center p-3 rounded-md shadow-lg ${category.color} text-3xl`}>
                          {category.icon}
                        </span>
                      </div>
                      <h3 className="mt-8 text-lg font-medium text-gray-900 tracking-tight">{category.name}</h3>
                      <p className="mt-2 text-sm text-gray-500">
                        Professional {category.name.toLowerCase()} services.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </main>
  );
}
