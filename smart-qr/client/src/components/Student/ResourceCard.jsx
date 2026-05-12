import React, { useState, useEffect } from 'react';

const ResourceCard = ({ resource, departmentColor }) => {
  const [isUnread, setIsUnread] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    // Check local storage for unread tracking
    const openedItems = JSON.parse(localStorage.getItem('opened_resources') || '[]');
    if (openedItems.includes(resource.id)) {
      setIsUnread(false);
    }

    // Check local storage for bookmarks
    const bookmarkedItems = JSON.parse(localStorage.getItem('bookmarked_resources') || '[]');
    if (bookmarkedItems.includes(resource.id)) {
      setIsBookmarked(true);
    }
  }, [resource.id]);

  const markAsRead = () => {
    if (!isUnread) return;
    setIsUnread(false);
    const openedItems = JSON.parse(localStorage.getItem('opened_resources') || '[]');
    if (!openedItems.includes(resource.id)) {
      openedItems.push(resource.id);
      localStorage.setItem('opened_resources', JSON.stringify(openedItems));
    }
  };

  const toggleBookmark = () => {
    const bookmarkedItems = JSON.parse(localStorage.getItem('bookmarked_resources') || '[]');
    let newBookmarks;
    if (isBookmarked) {
      newBookmarks = bookmarkedItems.filter(id => id !== resource.id);
    } else {
      newBookmarks = [...bookmarkedItems, resource.id];
    }
    localStorage.setItem('bookmarked_resources', JSON.stringify(newBookmarks));
    setIsBookmarked(!isBookmarked);
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/resource/${resource.id}`;
    const text = `Check out this resource: ${resource.title}\n\n${shareUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleReport = () => {
    // In a real app, this would POST to /api/resources/:id/report
    alert('This link has been flagged and sent to the Admin Dashboard for review.');
  };

  return (
    <div 
      className="card" 
      onClick={markAsRead}
      style={{ 
        display: 'flex', 
        flexDirection: 'column',
        position: 'relative',
        borderLeft: `4px solid ${departmentColor || 'var(--accent-color)'}`
      }}
    >
      {/* Unread Badge */}
      {isUnread && (
        <span style={{ 
          position: 'absolute', top: '-8px', right: '-8px', 
          backgroundColor: '#ef4444', color: 'white', 
          fontSize: '0.65rem', fontWeight: 'bold', 
          padding: '2px 6px', borderRadius: '10px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}>
          NEW
        </span>
      )}

      {/* Header Area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div style={{ flex: 1, paddingRight: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>{resource.title}</h3>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span style={{ 
              display: 'inline-block', padding: '2px 6px', 
              backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '4px', 
              border: '1px solid var(--border-glass)', marginRight: '0.5rem' 
            }}>
              {resource.type}
            </span>
            Added: {resource.dateAdded}
          </p>
        </div>
        
        {/* Bookmark Icon */}
        <button onClick={(e) => { e.stopPropagation(); toggleBookmark(); }} style={{ padding: '4px' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill={isBookmarked ? "#eab308" : "none"} stroke={isBookmarked ? "#eab308" : "var(--text-secondary)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </button>
      </div>

      {/* Deadline Indicator (If Assignment/Project) */}
      {(resource.type === 'Assignment' || resource.type === 'Project') && resource.deadline && (
        <div style={{ 
          marginBottom: '1rem', padding: '0.5rem', 
          backgroundColor: resource.urgency === 'High' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(234, 179, 8, 0.1)',
          borderLeft: `2px solid ${resource.urgency === 'High' ? '#ef4444' : '#eab308'}`,
          borderRadius: '4px'
        }}>
          <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 600, color: resource.urgency === 'High' ? '#ef4444' : '#eab308' }}>
            Deadline: {resource.deadline}
          </p>
        </div>
      )}

      {/* Action Buttons Area */}
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-glass)' }}>
        
        {/* Explicit Download - STRICTLY NO AUTO DOWNLOAD */}
        <a 
          href={resource.fileUrl || '#'} 
          download 
          onClick={(e) => { e.stopPropagation(); markAsRead(); }}
          style={{ 
            flex: 1, textAlign: 'center', padding: '0.5rem', 
            backgroundColor: 'var(--accent-color)', color: 'white', 
            borderRadius: 'var(--radius-lg)', fontWeight: 600, fontSize: '0.875rem',
            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download
        </a>

        {/* WhatsApp Share */}
        <button 
          onClick={(e) => { e.stopPropagation(); handleShare(); }}
          style={{ 
            padding: '0.5rem', backgroundColor: '#25D366', color: 'white', 
            borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center' 
          }}
          title="Share via WhatsApp"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
          </svg>
        </button>

        {/* Report Broken Link */}
        <button 
          onClick={(e) => { e.stopPropagation(); handleReport(); }}
          style={{ 
            padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', 
            borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239, 68, 68, 0.3)'
          }}
          title="Report Broken Link"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>
          </svg>
        </button>

      </div>
    </div>
  );
};

export default ResourceCard;
