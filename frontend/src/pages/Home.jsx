import React, { useState, useEffect, useRef } from 'react';
import {
  Heart, MessageCircle, Share2, Bookmark, BookOpen,
  PenTool, Feather, Ghost, HeartPulse, Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import CommentSection from '../components/CommentSection';
import FamousPoetryModal from '../components/FamousPoetryModal';

const CATEGORIES = ['Poetry', 'Shayari', 'Horror', 'Romance'];

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPoetryModal, setShowPoetryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [feedType, setFeedType] = useState('latest'); // 'latest' or 'trending'

  const loaderRef = useRef(null);
  const loadingRef = useRef(false);

  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuthStore();

  const fetchPosts = async (pageNum, category, type) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      let url = `http://localhost:5000/api/posts?page=${pageNum}&limit=6${category ? `&category=${category}` : ''}`;
      if (type === 'trending') {
        url = `http://localhost:5000/api/posts/trending?page=${pageNum}&limit=6`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.posts) {
        setPosts(prev => pageNum === 1 ? data.posts : [...prev, ...data.posts]);
        setHasMore(data.hasMore);
      }
    } catch (err) {
      console.error('Failed to load posts:', err);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  // Reset/Fetch when category, page, or feedType changes
  useEffect(() => {
    fetchPosts(page, selectedCategory, feedType);
  }, [page, selectedCategory, feedType]);

  // Infinite scroll — watch sentinel div
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingRef.current) {
          setPage(prev => prev + 1);
        }
      },
      { rootMargin: '200px' }
    );
    const el = loaderRef.current;
    if (el) observer.observe(el);
    return () => { if (el) observer.unobserve(el); };
  }, [hasMore]);

  const handleLike = async (postId) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const res = await fetch(`http://localhost:5000/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setPosts(prev => prev.map(p =>
          p._id === postId ? { ...p, likes: Array(data.likes).fill(null) } : p
        ));
      }
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(prev => prev === cat ? '' : cat);
    setFeedType('latest'); // Trending doesn't support categories yet
    setPage(1);

    // Scroll to feed so the user sees the new posts loading
    const feedElement = document.getElementById('feed');
    if (feedElement) {
      feedElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFeedTypeChange = (type) => {
    setFeedType(type);
    setSelectedCategory(''); // Reset category when switching to trending
    setPage(1);
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6">

      {/* Famous Poetry Modal */}
      {showPoetryModal && <FamousPoetryModal onClose={() => setShowPoetryModal(false)} />}

      {/* Hero Section */}
      <div className="flex flex-col md:flex-row gap-6 mb-14">
        <div className="flex-1 bg-white rounded-3xl p-10 shadow-sm border border-gray-100 flex flex-col justify-center">
          <h1 className="font-serif text-5xl font-bold text-gray-900 leading-tight mb-4">
            Read. <span className="text-indigo-600">Write.</span> Inspire.
          </h1>
          <p className="text-xl text-gray-500 mb-8 leading-relaxed max-w-md">
            A platform where writers share poetry, stories, shayari and emotions.
          </p>
          <div className="flex gap-2 sm:gap-4 overflow-x-auto pb-4 hide-scrollbar mb-4">
            {CATEGORIES.map(category => (
              <button 
                key={category} 
                onClick={() => handleCategorySelect(category)}
                className={`flex-shrink-0 px-6 py-2 rounded-full font-semibold transition ${
                  selectedCategory === category 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-indigo-600 hover:text-indigo-600'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          
          <div className="flex gap-4 flex-wrap mb-6">
            <button
              onClick={() => document.getElementById('feed').scrollIntoView({ behavior: 'smooth' })}
              className="bg-gray-900 text-white px-8 py-3 rounded-full font-bold shadow-sm shadow-gray-300 hover:bg-black hover:shadow-md transition"
            >
              Start Reading
            </button>
            <button 
              onClick={() => setShowPoetryModal(true)}
              className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold shadow-sm shadow-indigo-200 hover:bg-indigo-700 hover:shadow-md transition flex items-center gap-2"
            >
              <BookOpen size={18} />
              Read Famous Poetry
            </button>
          </div>

          {/* Feed Type Toggle */}
          <div className="flex items-center gap-4 border-b border-gray-100 pb-2">
            <button
              onClick={() => handleFeedTypeChange('latest')}
              className={`pb-2 px-2 text-sm font-bold transition border-b-2 ${
                feedType === 'latest' ? 'border-indigo-600 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Latest Stories
            </button>
            <button
              onClick={() => handleFeedTypeChange('trending')}
              className={`pb-2 px-2 text-sm font-bold transition border-b-2 flex items-center gap-1 ${
                feedType === 'trending' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              🔥 Trending
            </button>
          </div>

        </div>

        <div className="md:w-80 bg-indigo-600 rounded-3xl p-8 text-white flex flex-col justify-between shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="font-serif text-2xl font-bold mb-3 flex items-center gap-2">
              <BookOpen size={22} /> Famous Poetry
            </h2>
            <p className="text-indigo-100 mb-8 leading-relaxed text-sm">
              Explore timeless works from legendary poets and writers from around the world.
            </p>
          </div>
          <button
            onClick={() => setShowPoetryModal(true)}
            className="bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 w-full relative z-10 border border-white/20"
          >
            <Feather size={18} /> Read Famous Poetry
          </button>
          <Feather size={150} className="absolute -bottom-8 -right-8 text-white opacity-10" />
        </div>
      </div>

      {/* Categories */}
      <div className="mb-14">
        <h2 className="font-serif text-2xl font-bold text-gray-900 mb-5">Explore Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Poetry', Icon: PenTool, bg: 'bg-purple-100', text: 'text-purple-600' },
            { label: 'Shayari', Icon: Heart, bg: 'bg-pink-100', text: 'text-pink-600' },
            { label: 'Horror', Icon: Ghost, bg: 'bg-red-100', text: 'text-red-600' },
            { label: 'Romance', Icon: HeartPulse, bg: 'bg-emerald-100', text: 'text-emerald-600' },
          ].map(({ label, Icon, bg, text }) => (
            <button
              key={label}
              onClick={() => handleCategorySelect(label)}
              className={`p-6 rounded-2xl shadow-sm border flex flex-col items-center hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group ${
                selectedCategory === label ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-gray-100'
              }`}
            >
              <div className={`w-14 h-14 rounded-full ${bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <Icon size={26} className={text} />
              </div>
              <span className="font-semibold text-gray-800 text-sm">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Feed */}
      <div id="feed" className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-7">
          <h2 className="font-serif text-2xl font-bold text-gray-900">Trending Posts</h2>
          <span className="text-sm font-medium text-indigo-600 cursor-pointer hover:text-indigo-800">View all</span>
        </div>

        {/* Empty state */}
        {!loading && posts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <BookOpen size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-semibold text-gray-600">No stories yet.</p>
            <p className="mt-1 text-sm text-gray-400">Be the first to share your thoughts!</p>
            <button
              onClick={() => isAuthenticated ? navigate('/upload') : navigate('/login')}
              className="mt-6 bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition"
            >
              Create Post
            </button>
          </div>
        )}

        <div className="space-y-8">
          {posts.map(post => (
            <PostCard
              key={post._id}
              post={post}
              token={token}
              isAuthenticated={isAuthenticated}
              onLike={() => handleLike(post._id)}
            />
          ))}
        </div>

        {/* Infinite scroll sentinel */}
        <div ref={loaderRef} className="flex justify-center py-10">
          {loading && (
            <div className="flex items-center gap-2 text-gray-400">
              <Loader2 size={22} className="animate-spin" />
              <span className="text-sm">Loading more stories…</span>
            </div>
          )}
          {!loading && !hasMore && posts.length > 0 && (
            <p className="text-gray-400 text-sm">✨ You've reached the end</p>
          )}
        </div>
      </div>
    </div>
  );
}

function PostCard({ post, onLike, isAuthenticated, token }) {
  const [localLikes, setLocalLikes] = useState(post.likes?.length || 0);
  const [liked, setLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`http://localhost:5000/api/comments/${post._id}`)
      .then(r => r.json())
      .then(data => setCommentCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {});

    if (isAuthenticated) {
      fetch(`http://localhost:5000/api/bookmarks/status/${post._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(r => r.json())
      .then(data => setBookmarked(data.bookmarked))
      .catch(() => {});
    }
  }, [post._id, isAuthenticated, token]);

  const handleLike = async () => {
    setLiked(prev => !prev);
    setLocalLikes(prev => liked ? prev - 1 : prev + 1);
    onLike();
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const res = await fetch(`http://localhost:5000/api/bookmarks/${post._id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setBookmarked(data.bookmarked);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      
      {/* Author */}
      <div className="p-6 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={post.author?.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${post.author?.username || 'U'}&backgroundColor=6366f1&fontFamily=Georgia`}
            alt={post.author?.username}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-50 cursor-pointer hover:ring-indigo-200 transition"
            onClick={() => navigate(`/profile/${post.author?.username}`)}
          />
          <div>
            <h4 
              className="font-semibold text-sm text-gray-900 cursor-pointer hover:text-indigo-600 transition"
              onClick={() => navigate(`/profile/${post.author?.username}`)}
            >
              {post.author?.username || 'Unknown'}
            </h4>
            <p className="text-xs text-gray-400">
              {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
          {post.category || 'General'}
        </span>
      </div>

      {/* Content */}
      <div className="px-6 pb-4">
        <h3 className="font-serif text-2xl font-bold text-gray-900 mb-3 leading-snug">{post.title}</h3>
        <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-[15px] line-clamp-5">{post.content}</p>
      </div>

      {/* Cover Image */}
      {post.image && (
        <div className="px-6 pb-4">
          <img
            src={`http://localhost:5000${post.image}`}
            alt="cover"
            className="w-full h-56 object-cover rounded-xl"
          />
        </div>
      )}

      {/* Action bar */}
      <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-gray-400">
        <div className="flex gap-5">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-sm font-semibold transition ${liked ? 'text-rose-500' : 'hover:text-rose-400'}`}
          >
            <Heart size={18} className={liked ? 'fill-rose-500' : ''} />
            <span>{localLikes}</span>
          </button>
          <button
            onClick={() => setShowComments(prev => !prev)}
            className={`flex items-center gap-1.5 text-sm font-semibold transition ${showComments ? 'text-indigo-600' : 'hover:text-indigo-500'}`}
          >
            <MessageCircle size={18} className={showComments ? 'fill-indigo-50' : ''} />
            <span>{commentCount}</span>
          </button>
        </div>
        <div className="flex gap-4">
          <button className="hover:text-gray-700 transition"><Share2 size={18} /></button>
          <button 
            onClick={handleBookmark}
            className={`transition ${bookmarked ? 'text-indigo-600' : 'hover:text-indigo-600'}`}
          >
            <Bookmark size={18} className={bookmarked ? 'fill-indigo-600' : ''} />
          </button>
        </div>
      </div>

      {/* Collapsible Comments */}
      {showComments && (
        <CommentSection
          postId={post._id}
          onCommentAdded={() => setCommentCount(prev => prev + 1)}
        />
      )}
    </article>
  );
}
