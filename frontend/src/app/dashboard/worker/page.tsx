'use client';

import React, { useEffect, useState } from 'react';
import api from '@/lib/axios';

interface Job {
  id: string;
  title: string;
  status: string;
  scheduledAt: string;
  service: { name: string };
  customer: { firstName: string; lastName: string };
}

export default function WorkerDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get('/jobs/worker');
        setJobs(response.data.jobs || []);
      } catch (err) {
        console.error('Failed to fetch jobs', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <div className="space-y-8 animate-in slide-in-from-left duration-500">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Worker Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">Manage your incoming service requests and set your availability.</p>
        </div>
        <div className="flex space-x-3">
          <button className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-2xl shadow-sm hover:shadow-md transition-all font-bold text-sm">
            Service Settings
          </button>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl shadow-lg shadow-blue-200 transition-all font-bold text-sm">
            View Schedule
          </button>
        </div>
      </header>

      {/* Worker Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">Total Earnings</p>
          <div className="flex items-end space-x-2">
            <h3 className="text-3xl font-bold text-gray-900">1,240</h3>
            <span className="text-sm font-bold text-gray-400 pb-1">TND</span>
          </div>
          <p className="text-xs text-green-600 font-bold mt-2">↑ 12% from last month</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 text-xl font-bold">🛠️</div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Active Jobs</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {jobs.filter(j => ['ACCEPTED', 'SCHEDULED', 'IN_PROGRESS'].includes(j.status)).length}
            </h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 text-xl font-bold">✨</div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Rating</p>
            <h3 className="text-2xl font-bold text-gray-900">4.8 / 5</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600 text-xl font-bold">✅</div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Completed</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {jobs.filter(j => j.status === 'COMPLETED').length}
            </h3>
          </div>
        </div>
      </div>

      {/* Incoming Requests Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Service Requests</h3>
          <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-bold">
            {jobs.length} total requests
          </span>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-500 animate-pulse">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-gray-500 font-bold">No requests found.</p>
              <p className="text-sm text-gray-400 mt-1">New requests will appear here once customers book your services.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Job Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">{job.title}</div>
                      <div className="flex items-center text-xs text-gray-500 mt-1">
                        <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-medium mr-2">{job.service.name}</span>
                        <span>{job.scheduledAt ? new Date(job.scheduledAt).toLocaleDateString() : 'No date set'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600">
                          {job.customer.firstName[0]}
                        </div>
                        <span className="text-sm text-gray-900 font-medium">
                          {job.customer.firstName} {job.customer.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full border ${
                        job.status === 'COMPLETED' ? 'bg-green-50 text-green-700 border-green-200' : 
                        job.status === 'PENDING' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                        'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-3">
                        {job.status === 'PENDING' && (
                          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm shadow-blue-100 transition-all">
                            Accept
                          </button>
                        )}
                        <button className="text-gray-600 font-bold text-xs p-1.5 hover:underline transition-all">
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
