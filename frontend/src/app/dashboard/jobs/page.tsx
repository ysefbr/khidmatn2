'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/axios';

interface Job {
  id: string;
  title: string;
  description: string;
  status: string;
  address: string;
  city: string;
  scheduledAt: string;
  completedAt: string;
  createdAt: string;
  service: { name: string; category: { name: string; icon: string } };
  worker?: { user: { firstName: string; lastName: string }; avgRating: number };
  customer?: { firstName: string; lastName: string };
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
  SCHEDULED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  IN_PROGRESS: 'bg-purple-50 text-purple-700 border-purple-200',
  COMPLETED: 'bg-green-50 text-green-700 border-green-200',
  CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
};

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get('/jobs');
        setJobs(response.data.jobs || []);
      } catch (err) {
        console.error('Failed to fetch jobs', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const filteredJobs = filterStatus === 'all'
    ? jobs
    : jobs.filter((j) => j.status === filterStatus);

  const updateJobStatus = async (jobId: string, status: string) => {
    try {
      await api.patch(`/jobs/${jobId}/status`, { status });
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, status } : j)),
      );
      if (selectedJob?.id === jobId) {
        setSelectedJob({ ...selectedJob, status });
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Jobs</h2>
          <p className="text-sm text-gray-500 mt-1">Track and manage all your service requests</p>
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'PENDING', 'ACCEPTED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              filterStatus === status
                ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            {status === 'all' ? 'All Jobs' : status.replace('_', ' ')}
            {status !== 'all' && (
              <span className="ml-2 bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
                {jobs.filter((j) => j.status === status).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex gap-8">
        {/* Jobs List */}
        <div className={`flex-1 space-y-4 ${selectedJob ? 'hidden md:block' : ''}`}>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-gray-100" />
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
              <div className="text-5xl mb-4">📋</div>
              <h3 className="font-bold text-gray-900 text-lg">No jobs found</h3>
              <p className="text-sm text-gray-400 mt-2">
                {filterStatus === 'all' ? "You don't have any jobs yet." : `No jobs with status "${filterStatus}".`}
              </p>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <div
                key={job.id}
                onClick={() => setSelectedJob(job)}
                className={`bg-white rounded-2xl p-6 border shadow-sm cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 ${
                  selectedJob?.id === job.id ? 'border-blue-300 ring-2 ring-blue-50' : 'border-gray-100'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{job.title}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded font-medium">
                        {job.service?.category?.icon} {job.service?.name}
                      </span>
                      {job.city && (
                        <span className="text-xs text-gray-400">📍 {job.city}</span>
                      )}
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-[10px] font-extrabold rounded-lg border ${statusColors[job.status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                    {job.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2">{job.description}</p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                  <span className="text-xs text-gray-400">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                  {(job.worker || job.customer) && (
                    <div className="flex items-center space-x-2">
                      <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">
                        {(job.worker?.user || job.customer)?.firstName[0]}
                      </div>
                      <span className="text-xs text-gray-600 font-medium">
                        {(job.worker?.user || job.customer)?.firstName} {(job.worker?.user || job.customer)?.lastName}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Job Detail Panel */}
        {selectedJob && (
          <div className="w-full md:w-[420px] bg-white rounded-2xl border border-gray-100 shadow-sm p-8 self-start sticky top-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Job Details</h3>
              <button onClick={() => setSelectedJob(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Title</p>
                <p className="font-bold text-gray-900">{selectedJob.title}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Service</p>
                <p className="text-gray-700">{selectedJob.service?.category?.icon} {selectedJob.service?.name}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                <span className={`px-3 py-1.5 text-xs font-bold rounded-lg border inline-block ${statusColors[selectedJob.status]}`}>
                  {selectedJob.status}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</p>
                <p className="text-sm text-gray-600 leading-relaxed">{selectedJob.description}</p>
              </div>
              {selectedJob.address && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Address</p>
                  <p className="text-sm text-gray-700">📍 {selectedJob.address}</p>
                </div>
              )}
              {selectedJob.scheduledAt && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Scheduled</p>
                  <p className="text-sm text-gray-700">📅 {new Date(selectedJob.scheduledAt).toLocaleString()}</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {user?.role === 'WORKER' && selectedJob.status === 'PENDING' && (
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => updateJobStatus(selectedJob.id, 'ACCEPTED')}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-100 transition-all"
                >
                  Accept Job
                </button>
                <button
                  onClick={() => updateJobStatus(selectedJob.id, 'CANCELLED')}
                  className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl font-bold text-sm transition-all border border-red-200"
                >
                  Decline
                </button>
              </div>
            )}
            {user?.role === 'WORKER' && selectedJob.status === 'ACCEPTED' && (
              <button
                onClick={() => updateJobStatus(selectedJob.id, 'IN_PROGRESS')}
                className="w-full mt-8 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-purple-100 transition-all"
              >
                Start Working
              </button>
            )}
            {user?.role === 'WORKER' && selectedJob.status === 'IN_PROGRESS' && (
              <button
                onClick={() => updateJobStatus(selectedJob.id, 'COMPLETED')}
                className="w-full mt-8 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-100 transition-all"
              >
                Mark as Completed
              </button>
            )}
            {user?.role === 'CUSTOMER' && selectedJob.status === 'COMPLETED' && (
              <button
                onClick={() => updateJobStatus(selectedJob.id, 'CONFIRMED')}
                className="w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-emerald-100 transition-all"
              >
                ✓ Confirm Completion
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
