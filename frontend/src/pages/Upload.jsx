import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ImagePlus, Loader2, CheckCircle2, Save } from 'lucide-react';
import useAuthStore from '../store/authStore';

const CATEGORIES = ['Poetry', 'Shayari', 'Horror', 'Romance', 'General'];

export default function Upload() {
  const { token, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const draftIdParam = searchParams.get('draftId');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Poetry');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [draftId, setDraftId] = useState(draftIdParam || null);
  const [saveStatus, setSaveStatus] = useState(''); // 'Saving...', 'Saved', ''
  
  // Refs for tracking changes to avoid unnecessary saves
  const initialLoadRef = useRef(true);
  const latestDataRef = useRef({ title, content, category });

  // Update latest data ref
  useEffect(() => {
    latestDataRef.current = { title, content, category };
  }, [title, content, category]);

  // Load existing draft if draftId is in URL
  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    
    if (draftIdParam) {
      const fetchDraft = async () => {
        try {
          const res = await fetch(`http://localhost:5000/api/posts/${draftIdParam}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setTitle(data.title);
            setContent(data.content);
            setCategory(data.category);
            if (data.image) setPreview(`http://localhost:5000${data.image}`);
            // Wait for next render to enable auto-save tracking
            setTimeout(() => { initialLoadRef.current = false; }, 500);
          }
        } catch (err) {
          console.error(err);
        }
      };
      fetchDraft();
    } else {
      initialLoadRef.current = false;
    }
  }, [draftIdParam, isAuthenticated, token, navigate]);

  const saveDraft = useCallback(async () => {
    const currentData = latestDataRef.current;
    if (!currentData.title && !currentData.content) return; // Don't save completely empty drafts
    
    setSaveStatus('Saving...');
    try {
      const formData = new FormData();
      formData.append('title', currentData.title || 'Untitled Draft');
      formData.append('content', currentData.content || '');
      formData.append('category', currentData.category);
      formData.append('status', 'draft');
      if (image) formData.append('image', image);

      let url = 'http://localhost:5000/api/posts';
      let method = 'POST';
      
      if (draftId) {
        url = `http://localhost:5000/api/posts/${draftId}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      
      if (res.ok) {
        setSaveStatus('Saved to Drafts');
        if (!draftId) {
          setDraftId(data._id);
          setSearchParams({ draftId: data._id }, { replace: true });
        }
        setTimeout(() => setSaveStatus(''), 3000);
      }
    } catch (err) {
      setSaveStatus('Save Failed');
    }
  }, [draftId, image, token, setSearchParams]);

  // Auto-save logic (debounced)
  useEffect(() => {
    if (initialLoadRef.current) return;
    
    const timer = setTimeout(() => {
      if (title || content) {
        saveDraft();
      }
    }, 2000); // Auto-save after 2s of inactivity

    return () => clearTimeout(timer);
  }, [title, content, category, image, saveDraft]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('category', category);
      formData.append('status', 'published'); // Make it live
      if (image) formData.append('image', image);

      let url = 'http://localhost:5000/api/posts';
      let method = 'POST';
      if (draftId) {
        url = `http://localhost:5000/api/posts/${draftId}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        navigate('/');
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to publish post');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        
        <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
          <h1 className="text-3xl font-serif font-bold text-gray-900">Write a Story</h1>
          <div className="flex items-center gap-4 text-sm font-medium text-gray-500">
            {saveStatus && (
              <span className={`flex items-center gap-1 ${saveStatus === 'Saved to Drafts' ? 'text-green-600' : 'text-gray-400'}`}>
                {saveStatus === 'Saving...' ? <Loader2 size={14} className="animate-spin" /> : (saveStatus === 'Saved to Drafts' ? <CheckCircle2 size={14} /> : <Save size={14} />)}
                {saveStatus}
              </span>
            )}
            <button 
              onClick={saveDraft}
              className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-full transition"
            >
              Save Draft
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handlePublish} className="space-y-6">
          
          {/* Title Input */}
          <div>
            <input
              type="text"
              placeholder="Give your writing a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-3xl font-serif font-bold text-gray-900 border-none focus:outline-none focus:ring-0 placeholder-gray-300 bg-transparent"
              autoFocus
            />
          </div>

          {/* Category Select */}
          <div className="flex flex-wrap gap-2 pt-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                  category === cat 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Main Content Area */}
          <div>
            <textarea
              placeholder="Tell your story..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows="12"
              className="w-full text-lg text-gray-800 border-none focus:outline-none focus:ring-0 placeholder-gray-300 resize-y bg-transparent leading-relaxed"
            />
          </div>

          {/* Image Upload Area */}
          <div className="pt-4 border-t border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-3">Add a Cover Image (Optional)</label>
            
            {preview ? (
              <div className="relative rounded-2xl overflow-hidden group">
                <img src={preview} alt="Preview" className="w-full h-64 object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center backdrop-blur-sm">
                  <label className="cursor-pointer bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-full font-medium backdrop-blur-md transition flex items-center gap-2">
                    <ImagePlus size={18} />
                    Change Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-gray-200 border-dashed rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition group">
                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-gray-400 group-hover:text-indigo-500 transition">
                  <ImagePlus size={32} className="mb-3" />
                  <p className="text-sm font-medium"><span className="text-indigo-600 font-semibold">Click to upload</span> or drag and drop</p>
                  <p className="text-xs mt-1">PNG, JPG, GIF up to 5MB</p>
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-6 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold shadow-sm shadow-indigo-200 hover:bg-indigo-700 hover:shadow-md transition flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? 'Publishing...' : 'Publish Story'}
            </button>
          </div>
          
        </form>
      </div>
    </div>
  );
}
