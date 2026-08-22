import React, { useState, useEffect } from 'react';
import { X, BookOpen, Loader2, Search, ChevronRight } from 'lucide-react';

const POETS = [
  'William Shakespeare', 'Emily Dickinson', 'Robert Frost', 'Edgar Allan Poe',
  'Walt Whitman', 'Pablo Neruda', 'Langston Hughes', 'William Blake'
];

export default function FamousPoetryModal({ onClose }) {
  const [poems, setPoems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPoet, setSelectedPoet] = useState('');
  const [selectedPoem, setSelectedPoem] = useState(null);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPoems = async (author) => {
    setLoading(true);
    setError('');
    setSelectedPoem(null);
    setPoems([]);
    try {
      const encodedAuthor = encodeURIComponent(author);
      const res = await fetch(`https://poetrydb.org/author/${encodedAuthor}/title,author`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setPoems(data.slice(0, 20));
      } else {
        setError('No poems found for this poet. Try another.');
      }
    } catch (err) {
      setError('Failed to load poems. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPoem = async (title, author) => {
    setLoading(true);
    setError('');
    try {
      const encodedTitle = encodeURIComponent(title);
      const res = await fetch(`https://poetrydb.org/title/${encodedTitle}`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setSelectedPoem(data[0]);
      } else {
        setError('Could not load this poem.');
      }
    } catch (err) {
      setError('Failed to fetch poem.');
    } finally {
      setLoading(false);
    }
  };

  const handlePoetSelect = (poet) => {
    setSelectedPoet(poet);
    setSearchQuery('');
    fetchPoems(poet);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSelectedPoet(searchQuery.trim());
    fetchPoems(searchQuery.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-indigo-600 text-white rounded-t-2xl">
          <div className="flex items-center gap-2">
            <BookOpen size={22} />
            <h2 className="font-serif text-xl font-bold">Famous Poetry</h2>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition">
            <X size={22} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          
          {/* Left: Poets list & Search */}
          <div className="w-52 flex-shrink-0 border-r border-gray-100 overflow-y-auto py-3 flex flex-col">
            <div className="px-3 mb-4">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Search any poet..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600">
                  <Search size={14} />
                </button>
              </form>
            </div>
            
            <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Suggestions</p>
            {POETS.map(poet => (
              <button
                key={poet}
                onClick={() => handlePoetSelect(poet)}
                className={`w-full text-left px-4 py-2.5 text-sm font-medium transition flex items-center justify-between group ${
                  selectedPoet === poet ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{poet.split(' ').slice(-1)[0]}</span>
                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100" />
              </button>
            ))}
          </div>

          {/* Right: Content */}
          <div className="flex-1 overflow-y-auto">
            {!selectedPoet && (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3 p-8">
                <BookOpen size={48} className="opacity-20" />
                <p className="text-center">Select a poet from the left to explore their timeless works.</p>
              </div>
            )}

            {loading && (
              <div className="flex items-center justify-center h-full">
                <Loader2 size={32} className="animate-spin text-indigo-400" />
              </div>
            )}

            {error && (
              <div className="p-6">
                <p className="text-red-500 text-sm bg-red-50 rounded-lg p-3">{error}</p>
              </div>
            )}

            {/* Poem List */}
            {!loading && !error && !selectedPoem && poems.length > 0 && (
              <div className="p-4">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-3">{selectedPoet} — {poems.length} poems</p>
                <div className="space-y-1">
                  {poems.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => fetchPoem(p.title, p.author)}
                      className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition flex items-center justify-between group border border-transparent hover:border-indigo-100"
                    >
                      <span className="truncate pr-4">{p.title}</span>
                      <ChevronRight size={14} className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-indigo-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Full Poem View */}
            {!loading && selectedPoem && (
              <div className="p-6">
                <button
                  onClick={() => setSelectedPoem(null)}
                  className="text-indigo-600 text-sm font-medium hover:text-indigo-800 mb-4 flex items-center gap-1"
                >
                  ← Back to list
                </button>
                <h3 className="font-serif text-2xl font-bold text-gray-900 mb-1">{selectedPoem.title}</h3>
                <p className="text-sm text-indigo-600 font-medium mb-6">{selectedPoem.author}</p>
                <div className="whitespace-pre-wrap text-gray-700 leading-loose font-serif text-base border-l-4 border-indigo-200 pl-4">
                  {selectedPoem.lines?.join('\n')}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
