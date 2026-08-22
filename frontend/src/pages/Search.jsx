import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Loader2, Search as SearchIcon, MapPin } from 'lucide-react';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      try {
        const [postsRes, usersRes] = await Promise.all([
          fetch(`http://localhost:5000/api/posts/search?q=${query}`),
          fetch(`http://localhost:5000/api/users/search/users?q=${query}`)
        ]);
        
        const postsData = await postsRes.json();
        const usersData = await usersRes.json();
        
        setPosts(postsData);
        setUsers(usersData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  if (!query) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-500">Please enter a search query.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      <div className="mb-8 border-b border-gray-100 pb-4">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <SearchIcon className="text-indigo-600" size={28} />
          Search Results for "{query}"
        </h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>
      ) : (
        <div className="space-y-12">
          
          {/* Users Section */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Users</h2>
            {users.length === 0 ? (
              <p className="text-gray-500">No users found.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {users.map(u => (
                  <div 
                    key={u._id}
                    onClick={() => navigate(`/profile/${u.username}`)}
                    className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm cursor-pointer hover:shadow-md transition"
                  >
                    <img 
                      src={u.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}`} 
                      alt={u.username}
                      className="w-12 h-12 rounded-full"
                    />
                    <span className="font-semibold text-gray-900">{u.username}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Posts Section */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Posts</h2>
            {posts.length === 0 ? (
              <p className="text-gray-500">No posts found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map(post => (
                  <div key={post._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-semibold px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md">{post.category}</span>
                      <span className="text-xs text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-gray-900 mb-2">{post.title}</h3>
                    <p className="text-gray-600 text-sm line-clamp-3 mb-4">{post.content}</p>
                    <div 
                      className="flex items-center gap-2 cursor-pointer hover:text-indigo-600 transition text-sm font-semibold"
                      onClick={() => navigate(`/profile/${post.author?.username}`)}
                    >
                      <img 
                        src={post.author?.profilePic || `https://api.dicebear.com/7.x/initials/svg?seed=${post.author?.username}`} 
                        className="w-6 h-6 rounded-full" 
                        alt="author" 
                      />
                      {post.author?.username}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
