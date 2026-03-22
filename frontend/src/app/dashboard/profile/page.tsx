'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/axios';

export default function ProfilePage() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    bio: '',
    city: '',
    location: '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [workerProfile, setWorkerProfile] = useState<any>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: '',
        bio: '',
        city: '',
        location: '',
      });

      const fetchProfile = async () => {
        try {
          const res = await api.get('/users/me');
          setFormData((prev) => ({
            ...prev,
            phone: res.data.phone || '',
          }));
          if (res.data.worker) {
            setWorkerProfile(res.data.worker);
            setFormData((prev) => ({
              ...prev,
              bio: res.data.worker.bio || '',
              city: res.data.worker.city || '',
              location: res.data.worker.location || '',
            }));
          }
        } catch (err) {
          console.error('Failed to load profile', err);
        }
      };

      fetchProfile();
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch('/users/me', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      });

      if (user?.role === 'WORKER') {
        await api.patch('/workers/profile', {
          bio: formData.bio,
          city: formData.city,
          location: formData.location,
        });
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Failed to save profile', err);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
        <p className="text-sm text-gray-500 mt-1">Manage your personal information and preferences</p>
      </div>

      {/* Avatar Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex items-center space-x-8">
        <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-4xl text-white font-bold shadow-xl shadow-blue-100">
          {user.firstName[0]}
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">{user.firstName} {user.lastName}</h3>
          <p className="text-sm text-gray-500">{user.email}</p>
          <div className="flex items-center space-x-2 mt-2">
            <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-lg font-bold">{user.role}</span>
            {workerProfile?.verified && (
              <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-lg font-bold">✓ Verified</span>
            )}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-600 mb-2">First Name</label>
            <input
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm shadow-sm transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600 mb-2">Last Name</label>
            <input
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm shadow-sm transition-all"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-600 mb-2">Phone Number</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm shadow-sm transition-all"
              placeholder="+216 XX XXX XXX"
            />
          </div>
        </div>
      </div>

      {/* Worker-specific fields */}
      {user.role === 'WORKER' && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Professional Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-2">City</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm shadow-sm transition-all"
                placeholder="e.g. Tunis"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-2">Location / Area</label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm shadow-sm transition-all"
                placeholder="e.g. Centre-ville"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-600 mb-2">Bio / Description</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm shadow-sm transition-all resize-none"
                placeholder="Tell customers about your experience and specialties..."
              />
            </div>
          </div>

          {workerProfile && (
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-50">
              <div className="bg-gray-50 p-4 rounded-xl text-center">
                <p className="text-2xl font-black text-gray-900">{workerProfile.avgRating}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Avg Rating</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl text-center">
                <p className="text-2xl font-black text-gray-900">{workerProfile.totalReviews}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Reviews</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl text-center">
                <p className="text-2xl font-black text-gray-900">{workerProfile.totalJobs}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Total Jobs</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Save Button */}
      <div className="flex items-center justify-end space-x-4">
        {saved && (
          <span className="text-green-600 font-bold text-sm animate-in fade-in">✓ Changes saved</span>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className={`bg-blue-600 hover:bg-blue-700 text-white px-10 py-3.5 rounded-2xl font-bold text-sm shadow-xl shadow-blue-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0 ${
            saving ? 'opacity-70 cursor-not-allowed' : ''
          }`}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
