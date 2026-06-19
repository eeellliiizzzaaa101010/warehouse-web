import { useState, useEffect, useRef } from 'react';
import CategorySelect from './CategorySelect';
import PersianDatePicker from './PersianDatePicker';
import { toGregorian } from '../api';

// ========== کامپوننت فیلد با لیست خودکار ==========
function AutoCompleteField({ value, onChange, placeholder, suggestions, label }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [inputValue, setInputValue] = useState(value || '');
  const wrapperRef = useRef(null);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);
    
    if (val.trim()) {
      const filtered = suggestions.filter(s => 
        s.toLowerCase().includes(val.toLowerCase())
      );
      setFilteredSuggestions(filtered);
      setShowDropdown(true);
    } else {
      setFilteredSuggestions(suggestions);
      setShowDropdown(true);
    }
  };

  const handleSelect = (suggestion) => {
    setInputValue(suggestion);
    onChange(suggestion);
    setShowDropdown(false);
  };

  const handleFocus = () => {
    setFilteredSuggestions(suggestions);
    setShowDropdown(true);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '10px 14px',
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          fontSize: '14px',
          fontFamily: 'inherit',
          transition: 'all 0.3s',
          boxSizing: 'border-box'
        }}
      />
      {showDropdown && filteredSuggestions.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          maxHeight: '200px',
          overflowY: 'auto',
          zIndex: 1000,
          marginTop: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          {filteredSuggestions.map((suggestion, index) => (
            <div
              key={index}
              onClick={() => handleSelect(suggestion)}
              style={{
                padding: '10px 14px',
                cursor: 'pointer',
                borderBottom: index < filteredSuggestions.length - 1 ? '1px solid #f0f0f0' : 'none',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
              onMouseLeave={(e) => e.target.style.background = 'white'}
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductModal({ product, onSave, onClose }) {
  const isEdit = !!product;
  const [form, setForm] = useState({
    code: '',
    name: '',
    categoryId: '',
    subCategoryId: '',
    unit: '',
    shelfLocation: '',
    initialQuantity: 0,
    minStockThreshold: 0,
    expiryDate: '',
  });
  const [error, setError] = useState('');
  const [autoCode, setAutoCode] = useState('');
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [unitSuggestions, setUnitSuggestions] = useState([]);
  const [locationSuggestions, setLocationSuggestions] = useState([]);

  // ========== تابع برای پاک کردن صفر هنگام فوکوس ==========
  const handleFocusNumber = (e, field) => {
    if (e.target.value === '0') {
      setFormField(field, '');
    }
  };

  useEffect(() => {
    const loadSuggestions = async () => {
      try {
        const token = localStorage.getItem('token');
        
        const unitsRes = await fetch('/api/products/units', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (unitsRes.ok) {
          const units = await unitsRes.json();
          setUnitSuggestions(units);
        }
        
        const locationsRes = await fetch('/api/products/locations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (locationsRes.ok) {
          const locations = await locationsRes.json();
          setLocationSuggestions(locations);
        }
      } catch (error) {
        console.error('خطا در بارگذاری لیست‌ها:', error);
      }
    };
    loadSuggestions();
  }, []);

  useEffect(() => {
    if (!isEdit) {
      fetch('/api/products/count')
        .then(res => res.json())
        .then(data => {
          const count = data.count || 0;
          setProductCount(count);
          
          if (count > 0) {
            fetch('/api/products/next-code')
              .then(res => res.json())
              .then(data => {
                if (data.code) {
                  setAutoCode(data.code);
                  setForm(prev => ({ ...prev, code: data.code }));
                }
              })
              .catch(err => console.error('خطا:', err));
          }
        })
        .catch(err => console.error('خطا:', err));
    }
  }, [isEdit]);

  useEffect(() => {
    if (product) {
      let expiryDate = product.expiryDate || '';
      if (expiryDate && expiryDate.includes('-')) {
        expiryDate = expiryDate.replace(/-/g, '/');
      }
      
      setForm({
        code: product.code || '',
        name: product.name || '',
        categoryId: product.categoryId || '',
        subCategoryId: product.subCategoryId || '',
        unit: product.unit || '',
        shelfLocation: product.shelfLocation || '',
        initialQuantity: product.quantity || 0,
        minStockThreshold: product.minStockThreshold || 0,
        expiryDate: expiryDate,
      });
    }
  }, [product]);

  const setFormField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!form.name.trim()) {
      setError('نام کالا الزامی است');
      setLoading(false);
      return;
    }

    let finalCode = form.code.trim();
    if (!finalCode && !isEdit && productCount === 0) {
      setError('لطفاً کد کالا را وارد کنید');
      setLoading(false);
      return;
    }
    if (!finalCode && !isEdit && productCount > 0) {
      finalCode = autoCode;
    }
    if (!finalCode) {
      setError('کد کالا نامعتبر است');
      setLoading(false);
      return;
    }

    try {
      const expiryDateForServer = form.expiryDate && form.expiryDate.trim() !== '' 
        ? (form.expiryDate.includes('/') ? toGregorian(form.expiryDate.replace(/\//g, '-')) : toGregorian(form.expiryDate))
        : null;
      
      const body = {
        code: finalCode,
        name: form.name.trim(),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        subCategoryId: form.subCategoryId ? Number(form.subCategoryId) : null,
        quantity: isEdit ? product.quantity : Number(form.initialQuantity) || 0,
        buyPrice: 0,
        sellPrice: 0,
        shelfLocation: form.shelfLocation || '',
        unit: form.unit || 'piece',
        active: true,
        minStockThreshold: Number(form.minStockThreshold) || 0,
        expiryDate: expiryDateForServer,
      };

      await onSave(body);
      onClose();
    } catch (err) {
      setError(err.message || 'خطا در ذخیره کالا');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{isEdit ? 'ویرایش کالا' : 'کالای جدید'}</h2>
        <form onSubmit={submit}>
          <div style={{ display: 'flex', gap: '30px' }}>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label>کد کالا</label>
                {isEdit ? (
                  <input value={form.code} disabled />
                ) : productCount === 0 ? (
                  <input 
                    value={form.code} 
                    onChange={(e) => setFormField('code', e.target.value)} 
                    placeholder="کد را وارد کنید"
                    autoFocus
                  />
                ) : (
                  <input value={autoCode} disabled />
                )}
                {!isEdit && productCount === 0 && (
                  <small style={{ color: '#94a3b8', fontSize: '11px' }}>برای اولین کالا، کد را خودتان وارد کنید</small>
                )}
                {!isEdit && productCount > 0 && (
                  <small style={{ color: '#94a3b8', fontSize: '11px' }}>کد کالا به صورت خودکار تولید می‌شود</small>
                )}
              </div>

              <div className="form-group">
                <label><span style={{ color: 'red' }}>*</span> نام کالا</label>
                <input 
                  value={form.name} 
                  onChange={(e) => setFormField('name', e.target.value)} 
                  required
                  placeholder="نام کالا"
                />
              </div>

              <div className="form-group">
                <label>گروه کالا</label>
                <CategorySelect 
                  value={form.categoryId} 
                  onChange={(val) => {
                    setFormField('categoryId', val);
                    setFormField('subCategoryId', '');
                  }}
                  subValue={form.subCategoryId}
                  onSubChange={(val) => setFormField('subCategoryId', val)}
                  placeholder="انتخاب یا ورود گروه کالا"
                />
              </div>

              <div className="form-group">
                <label>واحد</label>
                <AutoCompleteField
                  value={form.unit}
                  onChange={(val) => setFormField('unit', val)}
                  placeholder="انتخاب یا ورود واحد (اختیاری)"
                  suggestions={unitSuggestions}
                />
              </div>

              <div className="form-group">
                <label>مکان</label>
                <AutoCompleteField
                  value={form.shelfLocation}
                  onChange={(val) => setFormField('shelfLocation', val)}
                  placeholder="انتخاب یا ورود مکان (اختیاری)"
                  suggestions={locationSuggestions}
                />
              </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {!isEdit && (
                <div className="form-group">
                  <label><span style={{ color: 'red' }}>*</span> موجودی اولیه</label>
                  <input 
                    type="number" 
                    min="0" 
                    step="any" 
                    value={form.initialQuantity} 
                    onChange={(e) => setFormField('initialQuantity', e.target.value)} 
                    onFocus={(e) => handleFocusNumber(e, 'initialQuantity')}
                    placeholder="موجودی اولیه"
                  />
                </div>
              )}

              <div className="form-group">
                <label><span style={{ color: 'red' }}>*</span> نقطه سفارش</label>
                <input 
                  type="number" 
                  min="0" 
                  value={form.minStockThreshold} 
                  onChange={(e) => setFormField('minStockThreshold', e.target.value)} 
                  onFocus={(e) => handleFocusNumber(e, 'minStockThreshold')}
                  placeholder="نقطه سفارش"
                />
                <small style={{ color: '#94a3b8', fontSize: '11px', display: 'block', marginTop: '4px' }}>
                  حداقل موجودی برای هشدار کمبود
                </small>
              </div>

              <div className="form-group">
                <label>تاریخ انقضا</label>
                <div style={{ position: 'relative' }}>
                  <PersianDatePicker 
                    value={form.expiryDate} 
                    onChange={(date) => setFormField('expiryDate', date)}
                    placeholder="تاریخ انقضا (اختیاری)"
                  />
                  <span style={{ 
                    position: 'absolute', 
                    left: '12px', 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    fontSize: '16px',
                    pointerEvents: 'none',
                    color: '#94a3b8'
                  }}>
                    📅
                  </span>
                </div>
              </div>
            </div>

          </div>
          
          {error && <p className="error-msg" style={{ color: 'red', marginTop: '12px' }}>{error}</p>}
          
          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>انصراف</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'در حال ذخیره...' : (isEdit ? 'ویرایش' : 'ذخیره')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}