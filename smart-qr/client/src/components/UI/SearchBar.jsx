import React, { useState, useEffect, useRef } from 'react';
import Fuse from 'fuse.js';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Mock index data - in a real app, this is fetched from /api/search
  const searchIndex = [
    { id: 1, type: 'Department', title: 'Computer Science & Engineering', link: '/department/cse' },
    { id: 2, type: 'Subject', title: 'Data Structures & Algorithms', link: '/subject/dsa' },
    { id: 3, type: 'Subject', title: 'Database Management Systems', link: '/subject/dbms' },
    { id: 4, type: 'Resource', title: 'DBMS Chapter 1-3 Notes.pdf', link: '/resource/101' },
    { id: 5, type: 'Resource', title: 'Midterm Prep Notice', link: '/resource/102' }
  ];

  // Configure Fuse.js
  const fuse = new Fuse(searchIndex, {
    keys: ['title', 'type'],
    includeMatches: true,
    threshold: 0.3,
  });

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }
    const searchResults = fuse.search(query);
    setResults(searchResults.map(result => result.item));
  }, [query]);

  // Handle clicking outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const highlightMatch = (text, q) => {
    if (!q) return text;
    const regex = new RegExp(`(${q})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) => 
      regex.test(part) ? <mark key={i} style={{ backgroundColor: 'var(--accent-color)', color: 'white', padding: '0 2px', borderRadius: '2px' }}>{part}</mark> : part
    );
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%', maxWidth: '500px', margin: '0 auto 2rem auto' }}>
      
      {/* Search Input */}
      <div style={{ position: 'relative' }}>
        <svg 
          width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
        >
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search for departments, subjects, PDFs..."
          style={{
            width: '100%', padding: '1rem 1rem 1rem 3rem',
            backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(12px)',
            border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-lg)',
            color: 'var(--text-primary)', fontSize: '1rem',
            boxShadow: 'var(--shadow-glass)', transition: 'border-color 0.3s ease'
          }}
        />
      </div>

      {/* Dropdown Results */}
      {isOpen && query.length > 0 && (
        <div style={{
          position: 'absolute', top: '110%', left: 0, width: '100%',
          backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(16px)',
          border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-glass)', zIndex: 50, maxHeight: '300px', overflowY: 'auto'
        }}>
          {results.length > 0 ? (
            <ul style={{ listStyle: 'none', padding: '0.5rem', margin: 0 }}>
              {results.map((item) => (
                <li key={item.id} style={{ marginBottom: '0.25rem' }}>
                  <a 
                    href={item.link}
                    style={{
                      display: 'flex', flexDirection: 'column', padding: '0.75rem 1rem',
                      borderRadius: '0.5rem', color: 'var(--text-primary)',
                      textDecoration: 'none', transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <span style={{ fontWeight: 600 }}>{highlightMatch(item.title, query)}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.type}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No results found for "{query}"
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default SearchBar;
