import React, { useState, useEffect } from 'react';
import { Send, Trash2, Loader2 } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function CommentSection({ postId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { isAuthenticated, token, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`http://localhost:5000/api/comments/${postId}`)
      .then(r => r.json())
      .then(data => { setComments(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`http://localhost:5000/api/comments/${postId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ content: text.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        setComments(prev => [data, ...prev]);
        setText('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setComments(prev => prev.filter(c => c._id !== commentId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="px-6 py-5 border-t border-gray-100 bg-gray-50/40">
      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-3 mb-5">
        <img
          src={user?.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'U'}`}
          alt="you"
          className="w-8 h-8 rounded-full flex-shrink-0 mt-0.5 object-cover"
        />
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={isAuthenticated ? "Add a comment…" : "Login to comment"}
            disabled={!isAuthenticated || submitting}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white disabled:opacity-60 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!isAuthenticated || submitting || !text.trim()}
            className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </form>

      {/* Comments list */}
      {loading ? (
        <div className="flex justify-center py-4">
          <Loader2 size={20} className="animate-spin text-gray-300" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-center text-sm text-gray-400 py-3">No comments yet. Be the first!</p>
      ) : (
        <div className="space-y-3">
          {comments.map(c => (
            <div key={c._id} className="flex gap-3 group">
              <img
                src={c.author?.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${c.author?.username || 'U'}`}
                alt={c.author?.username}
                className="w-7 h-7 rounded-full flex-shrink-0 mt-0.5 object-cover"
              />
              <div className="flex-1 bg-white rounded-xl px-3 py-2 border border-gray-100">
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-xs text-gray-800">{c.author?.username}</span>
                  {user && c.author?._id === user._id && (
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition ml-2"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-700 mt-0.5 leading-snug">{c.content}</p>
                <p className="text-[10px] text-gray-400 mt-1">
                  {new Date(c.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
