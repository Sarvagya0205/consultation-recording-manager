import { useState, useEffect, useCallback } from 'react';
import { HiOutlineSearch, HiOutlineX } from 'react-icons/hi';

export default function SearchBar({ onSearch, placeholder = 'Search by client name...' }) {
  const [query, setQuery] = useState('');

  // Debounced search
  const debouncedSearch = useCallback(() => {
    const timer = setTimeout(() => {
      onSearch(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, onSearch]);

  useEffect(() => {
    const cleanup = debouncedSearch();
    return cleanup;
  }, [debouncedSearch]);

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <div style={{ position: 'relative', maxWidth: 400, width: '100%' }}>
      <HiOutlineSearch
        size={18}
        style={{
          position: 'absolute',
          left: 14,
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-muted)',
          pointerEvents: 'none',
        }}
      />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="input-field"
        style={{ paddingLeft: 40, paddingRight: query ? 36 : 16 }}
        id="search-input"
      />
      {query && (
        <button
          onClick={handleClear}
          style={{
            position: 'absolute',
            right: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 2,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <HiOutlineX size={16} />
        </button>
      )}
    </div>
  );
}
