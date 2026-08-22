import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, TrendingUp, Users, Heart, Eye, Activity } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function Dashboard() {
  const { isAuthenticated, token, user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalViews: 0, totalLikes: 0, followers: 0, totalPosts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchAnalytics = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/users/me/analytics', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error('Failed to fetch analytics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [isAuthenticated, token, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-sm">
          <Activity size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Writer Analytics</h1>
          <p className="text-gray-500 font-medium">Track your performance and engagement.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric Cards */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition group">
          <div className="flex items-center gap-3 mb-4 text-gray-500 group-hover:text-indigo-600 transition">
            <Eye size={20} />
            <h3 className="font-semibold text-sm">Total Views</h3>
          </div>
          <p className="text-4xl font-bold text-gray-900">{stats.totalViews.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition group">
          <div className="flex items-center gap-3 mb-4 text-gray-500 group-hover:text-pink-600 transition">
            <Heart size={20} />
            <h3 className="font-semibold text-sm">Total Likes</h3>
          </div>
          <p className="text-4xl font-bold text-gray-900">{stats.totalLikes.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition group">
          <div className="flex items-center gap-3 mb-4 text-gray-500 group-hover:text-blue-600 transition">
            <Users size={20} />
            <h3 className="font-semibold text-sm">Followers</h3>
          </div>
          <p className="text-4xl font-bold text-gray-900">{stats.followers.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition group">
          <div className="flex items-center gap-3 mb-4 text-gray-500 group-hover:text-green-600 transition">
            <TrendingUp size={20} />
            <h3 className="font-semibold text-sm">Published Stories</h3>
          </div>
          <p className="text-4xl font-bold text-gray-900">{stats.totalPosts.toLocaleString()}</p>
        </div>
      </div>
      
      {/* Empty State for charts */}
      <div className="mt-12 bg-white p-10 rounded-3xl shadow-sm border border-gray-100 text-center">
        <TrendingUp size={48} className="mx-auto text-gray-200 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">More insights coming soon!</h2>
        <p className="text-gray-500 max-w-md mx-auto">
          We are currently gathering enough data to generate historical charts and audience demographics for you. Keep writing!
        </p>
      </div>
    </div>
  );
}
