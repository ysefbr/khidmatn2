'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import api from '@/lib/axios';

interface Category {
  id: string;
  name: string;
  icon: string;
  slug: string;
}

interface WorkerService {
  price: number;
  worker: {
    id: string;
    avgRating: number;
    user: {
      firstName: string;
      lastName: string;
      avatar: string | null;
    };
  };
}

interface Service {
  id: string;
  name: string;
  description: string;
  category: Category;
  workerServices: WorkerService[];
}

export default function ServicesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, srRes] = await Promise.all([
          api.get('/categories'),
          api.get('/services'),
        ]);
        setCategories(catRes.data);
        setServices(srRes.data);
      } catch (error) {
        console.error('Failed to load services:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredServices = services.filter((service) => {
    const matchesCategory = selectedCategory === 'all' || service.category.slug === selectedCategory;
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (service.description && service.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="max-w-7xl mx-auto flex flex-col pt-10 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">Our Services</h1>
          <p className="mt-4 text-xl text-gray-500">Find the right service for your needs</p>
        </div>

        {/* Search and Filter */}
        <div className="mb-10 flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="w-full md:w-1/2 relative">
            <input
              type="text"
              placeholder="Search for a service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg border-gray-300 border focus:ring-blue-500 focus:border-blue-500 text-gray-700"
            />
            <span className="absolute left-3 top-3.5 text-gray-400">🔍</span>
          </div>
          
          <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                  selectedCategory === 'all' 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium flex items-center gap-2 transition-colors ${
                    selectedCategory === cat.slug 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{cat.icon}</span> {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <div key={service.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col">
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {service.category.icon} {service.category.name}
                    </span>
                    <span className="text-sm text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded">
                      {service.workerServices?.length || 0} providers
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{service.name}</h3>
                  <p className="text-gray-600 line-clamp-3 mb-6 flex-1">{service.description}</p>
                  
                  {/* Highlight top provider if any */}
                  {service.workerServices && service.workerServices.length > 0 && (
                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                        {service.workerServices[0].worker.user.firstName.charAt(0)}
                      </div>
                      <div className="text-sm">
                        <p className="text-gray-900 font-medium">Top provider: {service.workerServices[0].worker.user.firstName}</p>
                        <p className="text-yellow-500 text-xs">⭐ {service.workerServices[0].worker.avgRating.toFixed(1)} rating</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                  <Link 
                    href={`/services/${service.id}`}
                    className="w-full text-center block text-blue-600 hover:text-blue-800 font-semibold"
                  >
                    View details & providers →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <span className="text-5xl mb-4 block">🔍</span>
            <h3 className="text-lg font-medium text-gray-900">No services found</h3>
            <p className="mt-1 text-gray-500">Try adjusting your category or search term.</p>
          </div>
        )}
      </div>
    </div>
  );
}
