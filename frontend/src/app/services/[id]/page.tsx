'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import api from '@/lib/axios';

interface Service {
  id: string;
  name: string;
  description: string;
  category: { name: string; icon: string };
  workerServices: Array<{
    price: number;
    priceUnit: string;
    worker: {
      id: string;
      bio: string;
      avgRating: number;
      user: { firstName: string; lastName: string }
    }
  }>;
}

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await api.get(`/services/${id}`);
        setService(response.data);
      } catch (err) {
        console.error('Failed to fetch service', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchService();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  if (!service) return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-10 text-center">
      <h2 className="text-3xl font-bold text-gray-900">Service Not Found</h2>
      <button onClick={() => router.back()} className="mt-4 text-blue-600 font-bold hover:underline">Go Back</button>
    </div>
  );

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12 mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full mb-4 uppercase tracking-widest">
                {service.category.icon} {service.category.name}
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">{service.name}</h1>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
               <p className="text-sm font-bold text-gray-400 uppercase tracking-tighter mb-1">Available Professionals</p>
               <h3 className="text-3xl font-black text-blue-600">{service.workerServices.length}</h3>
            </div>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl leading-relaxed italic border-l-4 border-blue-100 pl-6 py-2">
            "{service.description}"
          </p>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-8">Top Professionals for this Service</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {service.workerServices.map((ws, i) => (
            <div key={i} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <div className="flex items-center space-x-6 mb-6">
                <div className="h-16 w-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform">
                  {ws.worker.user.firstName[0]}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {ws.worker.user.firstName} {ws.worker.user.lastName}
                  </h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-amber-500 font-bold">★ {ws.worker.avgRating}</span>
                  </div>
                </div>
              </div>
              <p className="text-gray-500 text-sm line-clamp-3 mb-8">{ws.worker.bio || "No bio available."}</p>
              <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Starting from</span>
                  <span className="text-2xl font-black text-gray-900">{ws.price} <small className="text-sm text-gray-400 uppercase">TND / {ws.priceUnit}</small></span>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl shadow-lg shadow-blue-100 transition-all transform hover:-translate-y-1 active:translate-y-0 font-bold">
                  Book This Pro
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
