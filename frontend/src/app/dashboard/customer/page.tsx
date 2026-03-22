'use client';

import React, { useEffect, useState } from 'react';
import api from '@/lib/axios';

interface Job {
  id: string;
  title: string;
  status: string;
  scheduledAt: string;
  service: { name: string };
  worker?: { user: { firstName: string; lastName: string } };
}

export default function CustomerDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get('/jobs/customer');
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
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-sm text-gray-500 mt-1">Manage your service requests and bookings.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl shadow-lg shadow-blue-200 transition-all font-bold text-sm">
          Book New Service
        </button>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 text-xl font-bold">🛠️</div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Bookings</p>
            <h3 className="text-2xl font-bold text-gray-900">{jobs.length}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 text-xl font-bold">🕒</div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Pending Tasks</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {jobs.filter(j => j.status === 'PENDING').length}
            </h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600 text-xl font-bold">✅</div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Completed Jobs</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {jobs.filter(j => j.status === 'COMPLETED').length}
            </h3>
          </div>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Recent Service Requests</h3>
          <button className="text-blue-600 font-bold text-sm hover:underline hover:cursor-pointer transition-all">View All</button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-500 animate-pulse">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-sm text-gray-500">No jobs found. Book a service to get started.</p>
              <button className="mt-4 text-blue-600 font-bold text-sm p-4 hover:cursor-pointer transition-all">Book Now</button>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Service</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Worker</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Scheduled At</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">{job.title}</div>
                      <div className="text-xs text-gray-500">{job.service.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      {job.worker ? (
                        <div className="flex items-center space-x-2">
                          <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600">
                            {job.worker.user.firstName[0]}
                          </div>
                          <span className="text-sm text-gray-900 font-medium">
                            {job.worker.user.firstName} {job.worker.user.lastName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400 italic">Finding professional...</span>
                      )}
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
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {job.scheduledAt ? new Date(job.scheduledAt).toLocaleDateString() : 'TBD'}
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-blue-600 font-bold text-sm hover:underline hover:cursor-pointer transition-all">Details</button>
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
