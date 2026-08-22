import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PenSquare, LogIn, UserPlus, LogOut, BookOpen, Bell, Search, TrendingUp, ShieldAlert } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function Navbar() {
  const { isAuthenticated, user, logout, token } = useAuthStore();
  const navigate = useNavigate();
  
  const [showDropdown, setShowDropdown] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef(null);

  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  // Handle outside clicks
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearching(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch unread count
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUnread = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/notifications/unread-count', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setUnreadCount(data.count || 0);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [isAuthenticated, token]);

  // Search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/users/search/users?q=${searchQuery}`);
        const data = await res.json();
        setSearchResults(data);
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleNotificationsClick = async () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      try {
        const res = await fetch('http://localhost:5000/api/notifications', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setNotifications(data);
        
        if (unreadCount > 0) {
          await fetch('http://localhost:5000/api/notifications/mark-all-read', {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          setUnreadCount(0);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearching(false);
      setShowDropdown(false);
      navigate(`/search?q=${searchQuery.trim()}`);
    }
  };

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg group-hover:bg-indigo-700 transition">
              <BookOpen size={24} />
            </div>
            <span className="font-serif text-2xl font-bold text-gray-900 group-hover:text-indigo-700 transition">
              KavyaSagar
            </span>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:block flex-1 max-w-md mx-8 relative" ref={searchRef}>
            <form className="relative" onSubmit={handleSearchSubmit}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setIsSearching(true); }}
                onFocus={() => setIsSearching(true)}
                className="w-full bg-gray-50 border border-gray-200 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-white transition"
              />
            </form>
            {/* Search Dropdown */}
            {isSearching && searchQuery.trim() && (
              <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                {searchResults.length > 0 ? (
                  searchResults.map(u => (
                    <div 
                      key={u._id} 
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3"
                      onClick={() => { navigate(`/profile/${u.username}`); setIsSearching(false); setSearchQuery(''); }}
                    >
                      <img src={u.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}`} alt={u.username} className="w-8 h-8 rounded-full" />
                      <span className="font-medium text-gray-800 text-sm">{u.username}</span>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-gray-500 text-center">No users found</div>
                )}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/upload"
                  className="hidden sm:flex items-center gap-1.5 text-indigo-600 font-semibold hover:bg-indigo-50 px-4 py-2 rounded-full transition"
                >
                  <PenSquare size={18} /> Write
                </Link>

                {/* Notifications */}
                <div className="relative" ref={notifRef}>
                  <button 
                    onClick={handleNotificationsClick}
                    className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                    )}
                  </button>
                  {/* Notifications Dropdown */}
                  {showNotifications && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                        <h3 className="font-bold text-gray-900">Notifications</h3>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map(n => (
                            <div key={n._id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 flex gap-3 ${!n.read ? 'bg-indigo-50/30' : ''}`}>
                              <img src={n.sender.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${n.sender.username}`} alt={n.sender.username} className="w-10 h-10 rounded-full" />
                              <div className="flex-1">
                                <p className="text-sm text-gray-800">
                                  <span className="font-bold cursor-pointer hover:underline" onClick={() => { navigate(`/profile/${n.sender.username}`); setShowNotifications(false); }}>
                                    {n.sender.username}
                                  </span>
                                  {n.type === 'follow' && ' started following you.'}
                                  {n.type === 'like' && ` liked your post "${n.post?.title || 'Unknown'}"`}
                                  {n.type === 'comment' && ` commented on your post "${n.post?.title || 'Unknown'}"`}
                                </p>
                                <span className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-8 text-center text-gray-500 text-sm">No notifications yet.</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-2 hover:bg-gray-100 p-1 pr-3 rounded-full transition focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  >
                    <img
                      src={user?.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'U'}&backgroundColor=6366f1`}
                      alt="Profile"
                      className="w-8 h-8 rounded-full object-cover shadow-sm border border-gray-200"
                    />
                    <span className="font-medium text-sm text-gray-700 hidden md:block">
                      {user?.username}
                    </span>
                  </button>

                  {showDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                      <div className="py-1">
                        <div
                          className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 transition flex items-center gap-2 cursor-pointer"
                          onClick={() => { navigate(`/profile/${user?.username}`); setShowDropdown(false); }}
                        >
                          <BookOpen size={16} /> My Profile
                        </div>
                        <div
                          className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 transition flex items-center gap-2 cursor-pointer"
                          onClick={() => { navigate(`/drafts`); setShowDropdown(false); }}
                        >
                          <PenSquare size={16} /> Drafts
                        </div>
                        <div
                          className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 transition flex items-center gap-2 cursor-pointer"
                          onClick={() => { navigate(`/dashboard`); setShowDropdown(false); }}
                        >
                          <TrendingUp size={16} /> Analytics
                        </div>
                        {user?.role === 'admin' && (
                          <div
                            className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition flex items-center gap-2 cursor-pointer border-t border-gray-100"
                            onClick={() => { navigate(`/admin`); setShowDropdown(false); }}
                          >
                            <ShieldAlert size={16} /> Admin Panel
                          </div>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition flex items-center gap-2"
                        >
                          <LogOut size={16} /> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 text-gray-600 hover:text-indigo-600 font-semibold px-4 py-2 transition"
                >
                  <LogIn size={18} /> Login
                </Link>
                <Link
                  to="/signup"
                  className="flex items-center gap-1.5 bg-indigo-600 text-white hover:bg-indigo-700 font-semibold px-5 py-2 rounded-full transition shadow-sm"
                >
                  <UserPlus size={18} /> Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
