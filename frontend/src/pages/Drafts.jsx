import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, FileEdit } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function Drafts() {
  const { isAuthenticated, token } = useAuthStore();
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchDrafts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/posts/drafts', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setDrafts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDrafts();
  }, [isAuthenticated, token, navigate]);

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      <div className="mb-8 border-b border-gray-100 pb-4">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <FileEdit className="text-indigo-600" size={28} />
          Your Drafts
        </h1>
        <p className="text-gray-500 mt-2">Finish writing your unpublished stories.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>
      ) : drafts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-500 mb-4">You have no saved drafts.</p>
          <button 
            onClick={() => navigate('/upload')}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-indigo-700 transition"
          >
            Start Writing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {drafts.map(draft => (
            <div 
              key={draft._id} 
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition cursor-pointer"
              onClick={() => navigate(`/upload?draftId=${draft._id}`)}
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-gray-600 rounded-md">Draft</span>
                <span className="text-xs text-gray-400">Last edited {new Date(draft.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-gray-900 mb-2">{draft.title || 'Untitled Draft'}</h3>
              <p className="text-gray-600 text-sm line-clamp-3">{draft.content || 'No content yet...'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
