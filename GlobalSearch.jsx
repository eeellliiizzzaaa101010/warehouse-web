import { useState, useEffect, useRef } from 'react';
import { api } from '../api';

export default function GlobalSearch({ onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    const search = async () => {
      if (searchTerm.length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const products = await api.products.list(searchTerm);
        setResults(products.map(p => ({ type: 'product', label: `${p.code} - ${p.name}`, data: p })));
      } catch (error) {
        console.error('خطا:', error);
      } finally {
        setLoading(false);
      }
    };
    
    const delay = setTimeout(search, 300);
    return () => clearTimeout(delay);
  }, [searchTerm]);

  return (
    <div className="global-search-overlay" onClick={onClose}>
      <div className="global-search-box" onClick={e => e.stopPropagation()}>
        <div className="global-search-input-wrapper">
          <span className="global-search-icon">🔍</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="کد کالا، نام کالا، شخص، شماره سند..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="global-search-input"
          />
          <button className="global-search-close" onClick={onClose}>✕</button>
        </div>
        <div className="global-search-hint">عبارت موردنظر را وارد کنید.</div>
        {loading && <div className="global-search-empty">در حال جستجو...</div>}
        {results.length > 0 && (
          <div className="global-search-results">
            {results.map((item, index) => (
              <div key={index} className="global-search-result-item">
                <span>📦</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}
        {searchTerm.length >= 2 && results.length === 0 && !loading && (
          <div className="global-search-empty">نتیجه‌ای یافت نشد</div>
        )}
      </div>
    </div>
  );
}