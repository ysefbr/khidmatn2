'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import api from '@/lib/axios';

interface Worker {
  id: string;
  bio: string;
  city: string;
  avgRating: number;
  totalReviews: number;
  verified: boolean;
  user: {
    firstName: string;
    lastName: string;
    avatar?: string;
  };
}

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const response = await api.get('/workers');
        setWorkers(response.data.workers || []);
      } catch (err) {
        console.error('Failed to fetch workers', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkers();
  }, []);

  const filteredWorkers = workers.filter(worker => 
    `${worker.user.firstName} ${worker.user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.bio?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <header className="bg-white border-b border-gray-200 py-12 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl text-center md:text-left">
            Find <span className="text-blue-600">Verified</span> Professionals
          </h1>
          <p className="mt-4 text-xl text-gray-500 max-w-2xl text-center md:text-left">
            Connect with the best service providers in your city. Trusted and verified by the Khidma community.
          </p>
          
          <div className="mt-8 max-w-xl">
            <div className="relative group">
              <input
                type="text"
                placeholder="Search by name, profession or skill..."
                className="w-full px-6 py-4 rounded-2xl border-2 border-gray-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all shadow-sm group-hover:shadow-md text-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <div className="absolute right-4 top-4 text-2xl">🔍</div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-gray-800">
            {loading ? 'Discovering workers...' : `${filteredWorkers.length} professionals found`}
          </h2>
          <div className="flex space-x-2">
             <button className="bg-white px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 shadow-sm transition-all focus:ring-2 ring-blue-50">All Cities</button>
             <button className="bg-white px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 shadow-sm transition-all focus:ring-2 ring-blue-50">Rating</button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-3xl h-80 animate-pulse border-2 border-dashed border-gray-200"></div>
            ))}
          </div>
        ) : filteredWorkers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center group cursor-help">
            <div className="text-6xl mb-6 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">🕵️‍♂️</div>
            <h3 className="text-2xl font-bold text-gray-900">No professionals found</h3>
            <p className="text-gray-500 mt-2 max-w-sm">We couldn't find any workers matching your search criteria. Try a different keyword or browse categories.</p>
            <button 
              onClick={() => setSearchTerm('')}
              className="mt-6 text-blue-600 font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredWorkers.map((worker) => (
              <div key={worker.id} className="bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col group overflow-hidden hover:-translate-y-2 duration-300">
                <div className="p-8 flex-1">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-2xl text-white font-bold shadow-lg shadow-blue-100 group-hover:scale-110 duration-300">
                        {worker.user.firstName[0]}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {worker.user.firstName} {worker.user.lastName}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-amber-500 font-bold text-sm">★ {worker.avgRating}</span>
                          <span className="text-gray-400 text-xs">({worker.totalReviews} reviews)</span>
                        </div>
                      </div>
                    </div>
                    {worker.verified && (
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-lg font-extrabold flex items-center shadow-sm">
                        <span className="mr-1">✓</span> Verified
                      </span>
                    )}
                  </div>
                  
                  <p className="text-gray-600 text-sm line-clamp-3 italic leading-relaxed">
                    "{worker.bio}"
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mt-6">
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">{worker.city}</span>
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">Top Rated</span>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-50 border-t border-gray-100 group-hover:bg-blue-50 transition-all">
                  <button className="w-full py-3 bg-white border-2 border-gray-100 group-hover:border-blue-400 group-hover:text-blue-600 rounded-2xl font-bold text-sm text-gray-700 shadow-sm transition-all active:scale-95">
                    View Profile & Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
