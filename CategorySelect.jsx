import { useState, useEffect, useRef } from 'react';

export default function CategorySelect({ value, onChange, onSubChange, subValue, placeholder }) {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [parentId, setParentId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const wrapperRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadCategories = () => {
    const token = localStorage.getItem('token');
    fetch('/api/categories/tree', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setCategories(data);
        setFilteredCategories(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCategories(categories);
      return;
    }
    const filter = (cats, term) => {
      let result = [];
      for (const cat of cats) {
        if (cat.name.includes(term)) {
          result.push(cat);
        } else if (cat.children && cat.children.length) {
          const childrenMatch = filter(cat.children, term);
          if (childrenMatch.length) {
            result.push({ ...cat, children: childrenMatch });
          }
        }
      }
      return result;
    };
    setFilteredCategories(filter(categories, searchTerm));
  }, [searchTerm, categories]);

  const findCategoryById = (cats, id) => {
    for (const cat of cats) {
      if (cat.id == id) return cat;
      if (cat.children) {
        const found = findCategoryById(cat.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const getSelectedName = () => {
    if (!value) return '';
    const cat = findCategoryById(categories, parseInt(value));
    return cat ? cat.name : '';
  };

  const isDuplicateCategory = (name, parentIdVal) => {
    const checkDuplicate = (cats) => {
      for (const cat of cats) {
        if (cat.name === name && cat.parentId === parentIdVal) {
          return true;
        }
        if (cat.children && cat.children.length) {
          if (checkDuplicate(cat.children)) return true;
        }
      }
      return false;
    };
    return checkDuplicate(categories);
  };

  const handleSelect = (catId, catName) => {
    onChange(catId);
    setSearchTerm(catName);
    setShowDropdown(false);
    
    const cat = findCategoryById(categories, catId);
    setSelectedCategory(cat);
    setSubCategories(cat?.children || []);
    if (onSubChange) onSubChange('');
  };

  const addCategory = async (name, parentIdVal, isSub = false) => {
    setErrorMsg('');
    if (isLoading) return;
    
    if (!name.trim()) {
      setErrorMsg('لطفاً نام دسته را وارد کنید');
      return false;
    }

    if (isDuplicateCategory(name.trim(), parentIdVal)) {
      setErrorMsg(`"${name}" قبلاً تعریف شده است`);
      return false;
    }

    setIsLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          parentId: parentIdVal
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        await loadCategories();
        
        const newCategory = categories.find(c => c.name === name.trim());
        if (newCategory) {
          onChange(newCategory.id);
          setSearchTerm(newCategory.name);
        }
        
        setShowAddModal(false);
        setShowAddSubModal(false);
        setNewCategoryName('');
        setErrorMsg('');
        setIsLoading(false);
        return true;
      } else {
        const err = await res.json();
        setErrorMsg(err.error || 'خطا در افزودن');
        setIsLoading(false);
        return false;
      }
    } catch (err) {
      setErrorMsg('خطا در ارتباط با سرور');
      setIsLoading(false);
      return false;
    }
  };

  const renderOptions = (cats, level = 0) => {
    let items = [];
    for (const cat of cats) {
      let prefix = '';
      if (level === 1) prefix = '  └─ ';
      else if (level === 2) prefix = '    └─ ';
      items.push(
        <div 
          key={cat.id}
          onClick={() => handleSelect(cat.id, cat.name)}
          style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0' }}
        >
          {prefix} {cat.name}
        </div>
      );
      if (cat.children && cat.children.length) {
        items.push(...renderOptions(cat.children, level + 1));
      }
    }
    return items;
  };

  if (loading) {
    return <input type="text" disabled style={{ width: '100%', padding: '8px' }} />;
  }

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{ display: 'flex', gap: '8px' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            value={searchTerm || getSelectedName()}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
              setErrorMsg('');
              if (e.target.value === '') onChange('');
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder={placeholder || 'انتخاب یا ورود گروه کالا'}
            style={{ width: '100%', padding: '8px', borderRadius: '8px', border: errorMsg ? '1px solid red' : '1px solid #ccc' }}
            autoComplete="off"
          />
          
          {showDropdown && (
            <div style={{ 
              position: 'absolute', 
              top: '100%', 
              left: 0, 
              right: 0, 
              maxHeight: '250px', 
              overflowY: 'auto',
              background: 'white',
              border: '1px solid #ccc',
              borderRadius: '8px',
              zIndex: 1000,
              marginTop: '4px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              {filteredCategories.length > 0 ? (
                renderOptions(filteredCategories)
              ) : (
                <div style={{ padding: '12px', textAlign: 'center' }}>
                  <div style={{ color: errorMsg ? 'red' : '#333' }}>
                    {errorMsg || `"${searchTerm}" یافت نشد`}
                  </div>
                  {!errorMsg && (
                    <button 
                      onClick={() => {
                        setShowDropdown(false);
                        setParentId(null);
                        setNewCategoryName(searchTerm);
                        setShowAddModal(true);
                      }}
                      style={{ marginTop: '8px', padding: '4px 12px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      + اضافه کردن "{searchTerm}"
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        
        <button 
          type="button"
          onClick={() => {
            setParentId(value ? parseInt(value) : null);
            setNewCategoryName('');
            setErrorMsg('');
            setShowAddModal(true);
          }}
          style={{ padding: '8px 12px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          ➕
        </button>
      </div>

      {selectedCategory && selectedCategory.children && selectedCategory.children.length > 0 && (
        <div style={{ marginTop: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <select 
              value={subValue || ''} 
              onChange={(e) => onSubChange(e.target.value)}
              style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #ccc' }}
            >
              <option value="">-- انتخاب نوع --</option>
              {subCategories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <button 
              type="button"
              onClick={() => {
                setParentId(selectedCategory.id);
                setNewCategoryName('');
                setErrorMsg('');
                setShowAddSubModal(true);
              }}
              style={{ padding: '8px 12px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              ➕
            </button>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" style={{ width: '400px' }} onClick={(e) => e.stopPropagation()}>
            <h3>افزودن دسته جدید</h3>
            <div style={{ marginBottom: '16px' }}>
              <label>نام دسته</label>
              <input 
                type="text" 
                value={newCategoryName} 
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  setErrorMsg('');
                }}
                autoFocus
                style={{ width: '100%', padding: '8px', marginTop: '4px', border: errorMsg ? '1px solid red' : '1px solid #ccc' }}
              />
              {errorMsg && (
                <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errorMsg}</div>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowAddModal(false)}>انصراف</button>
              <button 
                className="btn btn-primary" 
                onClick={() => addCategory(newCategoryName, parentId, false)}
                disabled={isLoading}
              >
                {isLoading ? 'در حال افزودن...' : 'افزودن'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddSubModal && (
        <div className="modal-overlay" onClick={() => setShowAddSubModal(false)}>
          <div className="modal" style={{ width: '400px' }} onClick={(e) => e.stopPropagation()}>
            <h3>افزودن نوع جدید</h3>
            <div style={{ marginBottom: '16px', padding: '8px', background: '#f0f0f0', borderRadius: '8px' }}>
              <span>دسته والد: <strong>{selectedCategory?.name}</strong></span>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label>نام نوع</label>
              <input 
                type="text" 
                value={newCategoryName} 
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  setErrorMsg('');
                }}
                autoFocus
                style={{ width: '100%', padding: '8px', marginTop: '4px', border: errorMsg ? '1px solid red' : '1px solid #ccc' }}
              />
              {errorMsg && (
                <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errorMsg}</div>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowAddSubModal(false)}>انصراف</button>
              <button 
                className="btn btn-primary" 
                onClick={() => addCategory(newCategoryName, parentId, true)}
                disabled={isLoading}
              >
                {isLoading ? 'در حال افزودن...' : 'افزودن'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}