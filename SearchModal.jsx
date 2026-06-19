import { useState, useEffect } from 'react';
import { api } from '../api';

export default function SearchModal({ isOpen, onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [allData, setAllData] = useState({ products: [], documents: [], persons: [] });

  useEffect(() => {
    if (!isOpen) return;
    
    const loadAllData = async () => {
      try {
        const [products, documents, persons] = await Promise.all([
          api.products.list(),
          api.documents.list(),
          api.persons.list()
        ]);
        setAllData({ products, documents, persons });
      } catch (error) {
        console.error('خطا:', error);
      }
    };
    loadAllData();
  }, [isOpen]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    const term = searchTerm.toLowerCase().trim();
    const { products, documents, persons } = allData;
    
    const productResults = products
      .filter(p => p.name?.toLowerCase().includes(term) || p.code?.toLowerCase().includes(term))
      .map(p => ({ 
        type: 'product', 
        icon: '📦', 
        label: `${p.code} - ${p.name}`,
        data: p,
        action: () => {
          // رفتن به صفحه کالاها و انتخاب کالا
          onClose();
          // اینجا می‌تونی به صفحه کالاها بری
          window.location.hash = 'products';
        }
      }));

    const docResults = documents
      .filter(d => d.documentNumber?.toLowerCase().includes(term) || d.description?.toLowerCase().includes(term))
      .map(d => ({ 
        type: 'document', 
        icon: '📄', 
        label: `سند ${d.documentNumber} - ${d.description || 'بدون شرح'}`,
        data: d,
        action: () => {
          onClose();
          window.location.hash = 'documents';
        }
      }));

    const personResults = persons
      .filter(p => p.name?.toLowerCase().includes(term))
      .map(p => ({ 
        type: 'person', 
        icon: '👤', 
        label: p.name,
        data: p,
        action: () => {
          onClose();
          window.location.hash = 'persons';
        }
      }));

    setResults([...productResults, ...docResults, ...personResults]);
  }, [searchTerm, allData]);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      setResults([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      zIndex: 10000,
      paddingTop: '80px'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '24px',
        width: '640px',
        maxWidth: '92%',
        maxHeight: '75vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.25)'
      }}>
        <div style={{ 
          fontSize: '18px', 
          fontWeight: '700', 
          color: '#1e293b', 
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '2px solid #e2e8f0'
        }}>
          🔍 جستجوی سراسری
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '2px solid #e2e8f0', padding: '4px 0' }}>
          <input
            type="text"
            placeholder="کد کالا، نام کالا، شخص، شماره سند ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              padding: '12px 0',
              fontSize: '16px',
              fontFamily: 'inherit',
              outline: 'none',
              background: 'transparent'
            }}
            autoFocus
          />
          <button 
            onClick={onClose} 
            style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', padding: '0 8px' }}
          >
            ✕
          </button>
        </div>
        
        {!searchTerm.trim() && (
          <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '12px' }}>
            عبارت موردنظر را وارد کنید.
          </div>
        )}
        
        {results.length > 0 ? (
          <div style={{ marginTop: '12px' }}>
            {/* گروه‌بندی بر اساس نوع */}
            {['product', 'document', 'person'].map(type => {
              const items = results.filter(r => r.type === type);
              if (items.length === 0) return null;
              const typeLabel = {
                product: '📦 کالاها',
                document: '📄 اسناد',
                person: '👤 اشخاص'
              }[type];
              
              return (
                <div key={type}>
                  <div style={{ 
                    fontSize: '13px', 
                    fontWeight: '600', 
                    color: '#64748b',
                    padding: '12px 0 8px 0',
                    borderBottom: '1px solid #e2e8f0',
                    marginBottom: '4px'
                  }}>
                    {typeLabel}
                  </div>
                  {items.map((item, index) => (
                    <div 
                      key={index} 
                      onClick={item.action}
                      style={{ 
                        padding: '10px 14px', 
                        borderRadius: '8px', 
                        cursor: 'pointer', 
                        borderBottom: '1px solid #f0f0f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                      onMouseLeave={(e) => e.target.style.background = 'white'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                      <span style={{ 
                        fontSize: '12px', 
                        color: '#6366f1', 
                        fontWeight: '500',
                        background: '#e0e7ff',
                        padding: '2px 12px',
                        borderRadius: '12px'
                      }}>
                        مشاهده
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ) : searchTerm.trim() && (
          <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>🔍</div>
            <div>نتیجه‌ای یافت نشد</div>
            <div style={{ fontSize: '13px', marginTop: '4px' }}>عبارت جستجو را تغییر دهید.</div>
          </div>
        )}
      </div>
    </div>
  );
}