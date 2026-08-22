import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, UserPlus, Check, Calendar, BookOpen, X } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, token, isAuthenticated } = useAuthStore();
  
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [activeTab, setActiveTab] = useState('published'); // 'published' or 'drafts'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'followers' or 'following'
  const [modalData, setModalData] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:5000/api/users/${username}`);
        if (!res.ok) {
          setError('User not found');
          return;
        }
        const data = await res.json();
        setProfile(data.user);
        setPosts(data.posts);
        setFollowerCount(data.followerCount);
        setFollowingCount(data.followingCount);
        
        // Check if currently following
        if (isAuthenticated && data.user._id !== currentUser?._id) {
          const followRes = await fetch(`http://localhost:5000/api/follow/status/${data.user._id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const followData = await followRes.json();
          setIsFollowing(followData.followed);
        }

        // Fetch drafts if viewing own profile
        if (isAuthenticated && data.user._id === currentUser?._id) {
          const draftsRes = await fetch('http://localhost:5000/api/posts/drafts', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (draftsRes.ok) {
            const draftsData = await draftsRes.json();
            setDrafts(draftsData);
          }
        }
      } catch (err) {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [username, isAuthenticated, currentUser, token]);

  const handleFollow = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const res = await fetch(`http://localhost:5000/api/follow/${profile._id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setIsFollowing(data.followed);
        setFollowerCount(prev => data.followed ? prev + 1 : prev - 1);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openModal = async (type) => {
    setModalType(type);
    setShowModal(true);
    setModalLoading(true);
    setModalData([]);
    try {
      const res = await fetch(`http://localhost:5000/api/follow/${type}/${profile._id}`);
      const data = await res.json();
      setModalData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-500 font-semibold">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      
      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[70vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-lg text-gray-900 capitalize">{modalType}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-2">
              {modalLoading ? (
                <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-indigo-600" /></div>
              ) : modalData.length === 0 ? (
                <div className="text-center py-10 text-gray-500 text-sm">No {modalType} yet.</div>
              ) : (
                modalData.map(u => (
                  <div 
                    key={u._id} 
                    onClick={() => { setShowModal(false); navigate(`/profile/${u.username}`); }}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition"
                  >
                    <img 
                      src={u.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}&backgroundColor=6366f1`} 
                      alt={u.username} 
                      className="w-10 h-10 rounded-full" 
                    />
                    <span className="font-semibold text-gray-900">{u.username}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center md:items-start gap-8 mb-12 relative overflow-hidden">
        {/* Cover Graphic */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-indigo-100 to-purple-100 z-0"></div>
        
        <div className="relative z-10 flex flex-col items-center md:items-start w-full mt-10">
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-end w-full border-b border-gray-100 pb-8">
            <img 
              src={profile.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${profile.username}&backgroundColor=6366f1`}
              alt={profile.username}
              className="w-32 h-32 rounded-full border-4 border-white shadow-md object-cover bg-white"
            />
            <div className="flex-1 text-center md:text-left">
              <h1 className="font-serif text-3xl font-bold text-gray-900 mb-1">{profile.username}</h1>
              <p className="text-gray-500 flex items-center justify-center md:justify-start gap-1 text-sm">
                <Calendar size={14} /> Joined {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </p>
            </div>
            {currentUser?._id !== profile._id ? (
              <button 
                onClick={handleFollow}
                className={`px-6 py-2.5 rounded-full font-semibold transition flex items-center gap-2 ${
                  isFollowing 
                  ? 'bg-gray-100 text-gray-800 hover:bg-gray-200' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {isFollowing ? <><Check size={18} /> Following</> : <><UserPlus size={18} /> Follow</>}
              </button>
            ) : (
              <button className="px-6 py-2.5 rounded-full font-semibold bg-gray-100 text-gray-800 hover:bg-gray-200 transition">
                Edit Profile
              </button>
            )}
          </div>
          
          <div className="flex justify-center md:justify-start gap-8 w-full pt-6">
            <div className="text-center">
              <span className="block font-bold text-xl text-gray-900">{posts.length}</span>
              <span className="text-sm text-gray-500 font-medium">Posts</span>
            </div>
            <div className="text-center cursor-pointer hover:opacity-70 transition" onClick={() => openModal('followers')}>
              <span className="block font-bold text-xl text-gray-900">{followerCount}</span>
              <span className="text-sm text-gray-500 font-medium">Followers</span>
            </div>
            <div className="text-center cursor-pointer hover:opacity-70 transition" onClick={() => openModal('following')}>
              <span className="block font-bold text-xl text-gray-900">{followingCount}</span>
              <span className="text-sm text-gray-500 font-medium">Following</span>
            </div>
          </div>
        </div>
      </div>

      {/* User's Posts / Drafts Toggle */}
      <div className="flex items-center gap-6 mb-6 border-b border-gray-100 pb-2">
        <button 
          onClick={() => setActiveTab('published')}
          className={`pb-2 font-bold transition border-b-2 flex items-center gap-2 ${
            activeTab === 'published' ? 'border-indigo-600 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <BookOpen size={20} className={activeTab === 'published' ? 'text-indigo-600' : ''} />
          Stories by {profile.username}
        </button>
        {currentUser?._id === profile._id && (
          <button 
            onClick={() => setActiveTab('drafts')}
            className={`pb-2 font-bold transition border-b-2 flex items-center gap-2 ${
              activeTab === 'drafts' ? 'border-indigo-600 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Drafts ({drafts.length})
          </button>
        )}
      </div>
      
      {activeTab === 'published' ? (
        posts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-500">{profile.username} hasn't published anything yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map(post => (
              <div key={post._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition cursor-pointer" onClick={() => navigate(`/`)}>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md">{post.category}</span>
                  <span className="text-xs text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="font-serif text-xl font-bold text-gray-900 mb-2 line-clamp-1">{post.title}</h3>
                <p className="text-gray-600 text-sm line-clamp-3">{post.content}</p>
              </div>
            ))}
          </div>
        )
      ) : (
        drafts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-500">You have no saved drafts.</p>
            <button 
              onClick={() => navigate('/upload')}
              className="mt-4 bg-indigo-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-indigo-700 transition"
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
        )
      )}
    </div>
  );
}
