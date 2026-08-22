import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Trash2, Ban, ShieldAlert, Activity } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function AdminPanel() {
  const { isAuthenticated, token, user } = useAuthStore();
  const navigate = useNavigate();
  
  const [data, setData] = useState({ users: [], posts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/admin/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch admin data');
        const dashboardData = await res.json();
        setData(dashboardData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, token, user, navigate]);

  const handleDeletePost = async (postId) => {
    if (!confirm('Are you sure you want to delete this post globally?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setData(prev => ({ ...prev, posts: prev.posts.filter(p => p._id !== postId) }));
      } else {
        alert('Failed to delete post');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBanUser = async (userId) => {
    if (!confirm('Are you sure you want to permanently BAN this user and delete all their content?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/ban/${userId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setData(prev => ({ ...prev, users: prev.users.filter(u => u._id !== userId) }));
        alert('User banned and removed successfully');
      } else {
        alert('Failed to ban user');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 size={32} className="animate-spin text-red-600" /></div>;
  }

  if (error) {
    return <div className="text-center py-20 text-red-600 font-bold">{error}</div>;
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6">
      <div className="flex items-center gap-4 mb-10 pb-6 border-b border-red-100">
        <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shadow-sm border border-red-100">
          <ShieldAlert size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Admin Control Panel</h1>
          <p className="text-red-500 font-medium">Restricted Area. With great power comes great responsibility.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Users Moderation */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Activity size={20} className="text-gray-500" />
            Recent Users
          </h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {data.users.map(u => (
              <div key={u._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-3">
                  <img src={u.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}&backgroundColor=ef4444`} className="w-10 h-10 rounded-full" alt="avatar" />
                  <div>
                    <h3 className="font-bold text-gray-900">{u.username}</h3>
                    <p className="text-xs text-gray-500">{u.email} • {u.role}</p>
                  </div>
                </div>
                {u.role !== 'admin' && (
                  <button 
                    onClick={() => handleBanUser(u._id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition"
                    title="Ban User"
                  >
                    <Ban size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Posts Moderation */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Activity size={20} className="text-gray-500" />
            Recent Posts
          </h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {data.posts.map(post => (
              <div key={post._id} className="flex flex-col gap-2 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 line-clamp-1">{post.title}</h3>
                    <p className="text-xs text-gray-500">By {post.author?.username || 'Unknown'} • {new Date(post.createdAt).toLocaleDateString()}</p>
                  </div>
                  <button 
                    onClick={() => handleDeletePost(post._id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition flex-shrink-0"
                    title="Delete Post Globally"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{post.content}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
