'use client';

import React, { useEffect, useState } from 'react';
import api from '@/lib/axios';

import { 
  Users, 
  Settings, 
  Hammer, 
  Calendar, 
  CheckCircle, 
  MessageSquare, 
  BarChart, 
  Activity 
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 1250,
    workers: 840,
    jobs: 3200,
    activeJobs: 145,
    completedJobs: 2850,
    totalEarnings: 84500,
    messages: 12400
  });

  return (
    <div className="space-y-8 animate-in zoom-in duration-500">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Platform Analytics</h2>
          <p className="text-sm text-gray-500 mt-1">Real-time overview of the Khidma.tn ecosystem.</p>
        </div>
        <div className="flex space-x-3">
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-10 w-10 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shadow-sm">{i}</div>
            ))}
            <div className="h-10 w-10 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-sm hover:scale-105 transition-all cursor-pointer">+21</div>
          </div>
        </div>
      </header>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all">
            <Users size={80} />
          </div>
          <p className="text-xs text-blue-600 font-extrabold uppercase tracking-widest mb-3">Total Users</p>
          <div className="flex items-center space-x-3">
             <h3 className="text-3xl font-bold text-gray-900">{stats.users}</h3>
             <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-bold">+12%</span>
          </div>
          <p className="text-xs text-gray-400 mt-4 leading-relaxed line-clamp-1 italic">Growth in active customers this month</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all">
            <Hammer size={80} />
          </div>
          <p className="text-xs text-purple-600 font-extrabold uppercase tracking-widest mb-3">Service Providers</p>
          <div className="flex items-center space-x-3">
             <h3 className="text-3xl font-bold text-gray-900">{stats.workers}</h3>
             <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-bold">+4%</span>
          </div>
          <p className="text-xs text-gray-400 mt-4 leading-relaxed line-clamp-1 italic text-wrap">New professional workers registered</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all">
            <Calendar size={80} />
          </div>
          <p className="text-xs text-orange-600 font-extrabold uppercase tracking-widest mb-3">Daily Bookings</p>
          <div className="flex items-center space-x-3">
             <h3 className="text-3xl font-bold text-gray-900">{stats.activeJobs}</h3>
             <span className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-bold">+28%</span>
          </div>
          <p className="text-xs text-gray-400 mt-4 leading-relaxed line-clamp-1 italic ">System load is high today</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all text-emerald-900">
            <CheckCircle size={80} />
          </div>
          <p className="text-xs text-emerald-600 font-extrabold uppercase tracking-widest mb-3">Platform Revenue</p>
          <div className="flex items-center space-x-3">
             <h3 className="text-3xl font-bold text-gray-900">{stats.totalEarnings}</h3>
             <span className="text-xs text-gray-400 font-bold pb-1">TND</span>
          </div>
          <p className="text-xs text-gray-400 mt-4 leading-relaxed line-clamp-1 italic">Total gross volume processed</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100 min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Activity size={20} /></div>
              <h3 className="text-xl font-bold text-gray-900">System Monitoring</h3>
            </div>
            <select className="bg-gray-50 border-none text-xs font-bold text-gray-600 rounded-lg px-3 py-2 cursor-pointer outline-none">
              <option>Last 24 Hours</option>
              <option>Last 7 Days</option>
            </select>
          </div>
          <div className="flex-1 flex items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50">
            <div className="text-center group p-10 cursor-alias">
              <div className="mb-4 inline-block p-4 bg-white rounded-full shadow-sm text-blue-100 group-hover:text-blue-600 transition-all duration-300 transform group-hover:scale-110 group-active:scale-95"><BarChart size={32} /></div>
              <p className="text-sm font-bold text-gray-900">Interactive Analytics Coming Soon</p>
              <p className="text-xs text-gray-400 mt-1 italic">We are currently integrating real-time charting libraries.</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Settings size={20} /></div>
            <h3 className="text-xl font-bold text-gray-900">Action Center</h3>
          </div>
          <div className="space-y-4 flex-1">
             {[
               { title: 'New Worker Applications', count: 12, icon: '👷', color: 'bg-blue-50 text-blue-700' },
               { title: 'Pending Service Verifications', count: 5, icon: '⚖️', color: 'bg-orange-50 text-orange-700' },
               { title: 'Customer Support Tickets', count: 24, icon: '🎟️', color: 'bg-red-50 text-red-700' },
               { title: 'System Updates Available', count: 1, icon: '📦', color: 'bg-green-50 text-green-700' },
             ].map((action, i) => (
               <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-gray-50 hover:bg-gray-50 transition-all cursor-pointer group shadow-sm active:scale-95 duration-200">
                 <div className="flex items-center space-x-3">
                   <div className={`h-10 w-10 text-xl flex items-center justify-center rounded-xl bg-gray-100 group-hover:bg-white transition-all shadow-sm`}>{action.icon}</div>
                   <span className="text-sm font-bold text-gray-700 group-hover:text-blue-600">{action.title}</span>
                 </div>
                 <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${action.color}`}>{action.count}</span>
               </div>
             ))}
          </div>
          <button className="mt-8 w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-bold text-sm shadow-xl shadow-gray-200 transition-all transform hover:-translate-y-1 active:translate-y-0">
            Open Control Panel
          </button>
        </div>
      </div>
    </div>
  );
}
