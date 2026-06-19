import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import ProductModal from './ProductModal';
import ProductCardex from './ProductCardex';
import QuickInventoryModal from './QuickInventoryModal';
import moment from 'moment-jalaali';

moment.loadPersian({ dialect: 'persian-modern' });

export default function ProductsTab({ refreshKey, onChanged, filterProduct = '', onFilterClear }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState('');
  const [transactionStats, setTransactionStats] = useState({});
  const [showCardex, setShowCardex] = useState(false);
  const [cardexTransactions, setCardexTransactions] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [tempDocItems, setTempDocItems] = useState([]);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [categories, setCategories] = useState([]);
  
  const [showQuickInventory, setShowQuickInventory] = useState(false);
  const [selectedProductForInventory, setSelectedProductForInventory] = useState(null);
  
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  // ========== صفحه‌بندی ==========
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // ========== فیلتر از هشدارها ==========
  useEffect(() => {
    if (filterProduct) {
      setSearch(filterProduct);
    }
  }, [filterProduct]);

  useEffect(() => {
    if (search === '' && filterProduct) {
      if (onFilterClear) onFilterClear();
    }
  }, [search]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/categories', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (e) {
        console.error('خطا در دریافت گروه‌ها:', e);
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openMenuId !== null && !event.target.closest('.fixed-dropdown') && !event.target.closest('.btn-icon')) {
        setOpenMenuId(null);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId]);

  const load = useCallback(async () => {
    try {
      const list = await api.products.list(search);
      setProducts(list);
      setTotalItems(list.length);
      setCurrentPage(1);
      setError('');
      
      const stats = {};
      for (const product of list) {
        try {
          const transactions = await api.transactions.getByProduct(product.id);
          const totalIn = transactions.filter(t => t.transType === 'IN').reduce((sum, t) => sum + t.quantity, 0);
          const totalOut = transactions.filter(t => t.transType === 'OUT').reduce((sum, t) => sum + t.quantity, 0);
          stats[product.id] = { totalIn, totalOut };
        } catch (e) {
          stats[product.id] = { totalIn: 0, totalOut: 0 };
        }
      }
      setTransactionStats(stats);
    } catch (e) {
      setError(e.message);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  // ========== محاسبه آیتم‌های صفحه جاری ==========
  const getCurrentPageItems = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return getSortedProducts().slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const changeItemsPerPage = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const getSortedProducts = () => {
    if (!sortField || !sortOrder) return products;
    
    const sorted = [...products];
    sorted.sort((a, b) => {
      let aVal, bVal;
      
      switch(sortField) {
        case 'code':
          const aNum = parseInt(a.code);
          const bNum = parseInt(b.code);
          aVal = isNaN(aNum) ? 0 : aNum;
          bVal = isNaN(bNum) ? 0 : bNum;
          break;
        case 'name':
          aVal = a.name;
          bVal = b.name;
          break;
        case 'category':
          const aCat = categories.find(c => c.id == a.categoryId);
          const bCat = categories.find(c => c.id == b.categoryId);
          aVal = aCat?.name || a.category || '';
          bVal = bCat?.name || b.category || '';
          break;
        case 'unit':
          aVal = getUnitLabel(a.unit);
          bVal = getUnitLabel(b.unit);
          break;
        case 'shelfLocation':
          aVal = a.shelfLocation || '';
          bVal = b.shelfLocation || '';
          break;
        case 'totalIn':
          aVal = transactionStats[a.id]?.totalIn || 0;
          bVal = transactionStats[b.id]?.totalIn || 0;
          break;
        case 'totalOut':
          aVal = transactionStats[a.id]?.totalOut || 0;
          bVal = transactionStats[b.id]?.totalOut || 0;
          break;
        case 'quantity':
          aVal = a.quantity;
          bVal = b.quantity;
          break;
        case 'minStockThreshold':
          aVal = a.minStockThreshold || 10;
          bVal = b.minStockThreshold || 10;
          break;
        case 'expiryDate':
          aVal = a.expiryDate || '';
          bVal = b.expiryDate || '';
          break;
        default:
          aVal = a.code;
          bVal = b.code;
      }
      
      if (sortField === 'code' || sortField === 'totalIn' || sortField === 'totalOut' || 
          sortField === 'quantity' || sortField === 'minStockThreshold') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      } else {
        if (typeof aVal === 'string') {
          return sortOrder === 'asc' 
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        } else {
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        }
      }
    });
    return sorted;
  };

  const handleSortAsc = (field) => {
    if (sortField === field && sortOrder === 'asc') {
      setSortField(null);
      setSortOrder(null);
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const handleSortDesc = (field) => {
    if (sortField === field && sortOrder === 'desc') {
      setSortField(null);
      setSortOrder(null);
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  const removeProduct = async (product) => {
    if (!confirm(`آیا از حذف کالا "${product.name}" مطمئن هستید؟`)) return;
    try {
      await api.products.remove(product.id);
      if (selected?.id === product.id) setSelected(null);
      onChanged();
      await load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleSave = async (body) => {
    if (modal === 'edit') {
      await api.products.update(selected.id, body);
    } else {
      await api.products.create(body);
    }
    onChanged();
    await load();
    setModal(null);
  };

  const showProductCardex = async (product) => {
    try {
      const transactions = await api.transactions.getByProduct(product.id);
      setCardexTransactions(transactions);
      setSelected(product);
      setShowCardex(true);
      setOpenMenuId(null);
    } catch (e) {
      alert('خطا در دریافت کاردکس');
    }
  };

  const addToTempDocument = (product) => {
    if (tempDocItems.find(item => item.id === product.id)) {
      alert('این کالا قبلاً به سند اضافه شده است');
      return;
    }
    setTempDocItems([...tempDocItems, { ...product, quantity: 1, note: '' }]);
    setOpenMenuId(null);
  };

  const removeFromTempDocument = (product) => {
    setTempDocItems(tempDocItems.filter(item => item.id !== product.id));
    setOpenMenuId(null);
  };

  const handleQuickInventory = (product) => {
    setSelectedProductForInventory(product);
    setShowQuickInventory(true);
    setOpenMenuId(null);
  };

  const toggleMenu = (id, event) => {
    if (openMenuId === id) {
      setOpenMenuId(null);
    } else {
      const rect = event.currentTarget.getBoundingClientRect();
      const menuWidth = 160;
      const spaceRight = window.innerWidth - rect.right;
      const spaceLeft = rect.left;
      
      let leftPosition;
      if (spaceRight < menuWidth && spaceLeft > menuWidth) {
        leftPosition = rect.left + window.scrollX - menuWidth + 20;
      } else {
        leftPosition = rect.right + window.scrollX - menuWidth;
      }
      
      setMenuPosition({
        top: rect.bottom + window.scrollY - 8,
        left: Math.max(5, leftPosition)
      });
      setOpenMenuId(id);
    }
  };

  const isInTempDoc = (productId) => {
    return tempDocItems.some(item => item.id === productId);
  };

  const exportToExcel = () => {
    window.open('/api/excel/export/products', '_blank');
  };

  const importFromExcel = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx, .xls';
    input.onchange = async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await fetch('/api/excel/import/products', {
          method: 'POST',
          body: formData
        });
        const data = await response.json();
        if (response.ok) {
          alert(data.message || 'ورودی با موفقیت انجام شد');
          load();
          onChanged();
        } else {
          alert(data.error || 'خطا در ورود فایل');
        }
      } catch (err) {
        alert('خطا در ارتباط با سرور');
      }
    };
    input.click();
  };

  const getUnitLabel = (unit) => {
    switch(unit) {
      case 'piece': return 'عدد';
      case 'kg': return 'کیلوگرم';
      case 'meter': return 'متر';
      case 'box': return 'کارتن';
      default: return unit;
    }
  };

  const getCategoryName = (product) => {
    if (!product) return '-';
    if (product.categoryName) return product.categoryName;
    if (product.category) return product.category;
    if (product.categoryId) {
      const found = categories.find(c => c.id == product.categoryId);
      return found ? found.name : '-';
    }
    return '-';
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return null;
    
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const expiry = new Date(expiryDate);
      expiry.setHours(0, 0, 0, 0);
      
      if (isNaN(expiry.getTime())) return null;
      
      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) {
        return { 
          type: 'expired', 
          label: 'منقضی شده', 
          color: '#ef4444',
          bgColor: '#fee2e2'
        };
      } else if (diffDays <= 30) {
        return { 
          type: 'warning', 
          label: 'هشدار انقضا', 
          color: '#d97706',
          bgColor: '#fef3c7'
        };
      } else {
        return { type: 'ok', label: '', color: '#10b981', bgColor: 'transparent' };
      }
    } catch (e) {
      return null;
    }
  };

  const formatDate = (date) => {
    if (!date) return '-';
    try {
      const year = parseInt(date.split('-')[0]);
      if (year > 1900 && year < 2100) {
        return moment(date).format('jYYYY/jMM/jDD');
      }
      if (date.includes('/')) {
        return date;
      }
      if (date.includes('-')) {
        return date.replace(/-/g, '/');
      }
      return date;
    } catch {
      return '-';
    }
  };

  const submitTempDocument = () => {
    alert(`سند ورود موقت با ${tempDocItems.length} کالا ثبت شد`);
    setTempDocItems([]);
  };

  const currentPageItems = getCurrentPageItems();

  const sortIconStyle = (field, order) => ({
    cursor: 'pointer', 
    lineHeight: '1', 
    fontSize: '9px',
    color: sortField === field && sortOrder === order ? '#6366f1' : '#ccc'
  });

  const sortWrapperStyle = {
    display: 'inline-flex', 
    flexDirection: 'column', 
    marginRight: '3px', 
    fontSize: '9px'
  };

  // ========== محاسبه آمار ==========
  const totalProducts = products.length;
  const lowStockCount = products.filter(p => p.quantity < (p.minStockThreshold || 10)).length;

  return (
    <>
      {tempDocItems.length > 0 && (
        <div className="temp-doc-bar">
          <div className="temp-doc-header">
            <span>📄 صدور سند ورود موقت ({tempDocItems.length})</span>
            <button className="btn btn-sm btn-outline" onClick={() => setTempDocItems([])}>انصراف از سند موقت</button>
          </div>
          <div className="temp-doc-items">
            {tempDocItems.map(item => (
              <div key={item.id} className="temp-doc-item">
                <span>{item.code} - {item.name}</span>
                <span>تعداد: {item.quantity}</span>
                <button className="btn-icon-small" onClick={() => removeFromTempDocument(item)}>🗑️</button>
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-sm" onClick={submitTempDocument}>صدور سند ورود موقت</button>
        </div>
      )}

      <div className="toolbar" style={{ justifyContent: "space-between" }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            placeholder="جستجو"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ 
              paddingRight: '35px',
              width: '280px'
            }}
          />
          <span style={{ 
            position: 'absolute', 
            right: '10px', 
            color: '#94a3b8',
            fontSize: '16px'
          }}>
            🔍
          </span>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button type="button" className="btn btn-outline" onClick={importFromExcel}>📥 ورود از اکسل</button>
          <button type="button" className="btn btn-outline" onClick={exportToExcel}>📤 خروجی به اکسل</button>
          <button type="button" className="btn btn-primary" onClick={() => setModal('add')}>➕ کالای جدید</button>
        </div>
      </div>
      
      {error && <p className="error-msg">{error}</p>}
      
      <div className="table-container">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>کد کالا <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('code')} style={sortIconStyle('code', 'asc')}>▲</span><span onClick={() => handleSortDesc('code')} style={{ ...sortIconStyle('code', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>نام کالا <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('name')} style={sortIconStyle('name', 'asc')}>▲</span><span onClick={() => handleSortDesc('name')} style={{ ...sortIconStyle('name', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>گروه <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('category')} style={sortIconStyle('category', 'asc')}>▲</span><span onClick={() => handleSortDesc('category')} style={{ ...sortIconStyle('category', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>واحد <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('unit')} style={sortIconStyle('unit', 'asc')}>▲</span><span onClick={() => handleSortDesc('unit')} style={{ ...sortIconStyle('unit', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>مکان <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('shelfLocation')} style={sortIconStyle('shelfLocation', 'asc')}>▲</span><span onClick={() => handleSortDesc('shelfLocation')} style={{ ...sortIconStyle('shelfLocation', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>جمع ورود <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('totalIn')} style={sortIconStyle('totalIn', 'asc')}>▲</span><span onClick={() => handleSortDesc('totalIn')} style={{ ...sortIconStyle('totalIn', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>جمع خروج <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('totalOut')} style={sortIconStyle('totalOut', 'asc')}>▲</span><span onClick={() => handleSortDesc('totalOut')} style={{ ...sortIconStyle('totalOut', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>موجودی فعلی <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('quantity')} style={sortIconStyle('quantity', 'asc')}>▲</span><span onClick={() => handleSortDesc('quantity')} style={{ ...sortIconStyle('quantity', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>نقطه سفارش <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('minStockThreshold')} style={sortIconStyle('minStockThreshold', 'asc')}>▲</span><span onClick={() => handleSortDesc('minStockThreshold')} style={{ ...sortIconStyle('minStockThreshold', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>تاریخ انقضا <span style={sortWrapperStyle}><span onClick={() => handleSortAsc('expiryDate')} style={sortIconStyle('expiryDate', 'asc')}>▲</span><span onClick={() => handleSortDesc('expiryDate')} style={{ ...sortIconStyle('expiryDate', 'desc'), marginTop: '-2px' }}>▼</span></span></th>
              <th style={{ padding: '8px', fontFamily: 'inherit' }}>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {currentPageItems.length === 0 ? (
              <tr><td colSpan={11} className="empty-state">کالایی یافت نشد</td></tr>
            ) : (
              currentPageItems.map((p) => {
                const stats = transactionStats[p.id] || { totalIn: 0, totalOut: 0 };
                const status = getExpiryStatus(p.expiryDate);
                const formattedDate = formatDate(p.expiryDate);
                
                return (
                  <tr key={p.id}>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{p.code}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{p.name}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{getCategoryName(p)}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{getUnitLabel(p.unit)}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{p.shelfLocation || '-'}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{stats.totalIn}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{stats.totalOut}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>
                      {(() => {
                        const isLowStock = p.quantity < (p.minStockThreshold || 10);
                        
                        if (isLowStock) {
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                              <span style={{ fontFamily: 'inherit', color: '#1e293b' }}>{p.quantity}</span>
                              <span style={{ 
                                fontFamily: 'inherit',
                                color: '#dc2626', 
                                fontSize: '11px', 
                                fontWeight: '600',
                                background: '#fee2e2',
                                padding: '2px 10px',
                                borderRadius: '12px',
                                display: 'inline-block'
                              }}>
                                کم موجود
                              </span>
                            </div>
                          );
                        }
                        
                        return <span style={{ fontFamily: 'inherit', color: '#1e293b' }}>{p.quantity}</span>;
                      })()}
                    </td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>{p.minStockThreshold || 10}</td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>
                      {(() => {
                        if (!formattedDate || formattedDate === '-') {
                          return <span>-</span>;
                        }
                        
                        if (status && status.type !== 'ok') {
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                              <span style={{ fontFamily: 'inherit', color: '#1e293b' }}>{formattedDate}</span>
                              <span style={{ 
                                fontFamily: 'inherit',
                                color: status.color, 
                                fontSize: '11px', 
                                fontWeight: '600',
                                background: status.bgColor,
                                padding: '2px 10px',
                                borderRadius: '12px',
                                display: 'inline-block'
                              }}>
                                {status.label}
                              </span>
                            </div>
                          );
                        }
                        
                        return <span style={{ fontFamily: 'inherit', color: '#1e293b' }}>{formattedDate}</span>;
                      })()}
                    </td>
                    <td style={{ padding: '8px', fontFamily: 'inherit' }}>
                      <div className="action-buttons">
                        <button className="btn-icon" onClick={() => addToTempDocument(p)}>+</button>
                        <button className="btn-icon text-danger" onClick={() => removeFromTempDocument(p)}>-</button>
                        <button className="btn-icon" onClick={(e) => toggleMenu(p.id, e)}>⋮</button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      
      {/* ========== پایین صفحه: موجودی، برچسب و صفحه‌بندی ========== */}
      <div className="table-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#475569' }}>📦 موجودی</span>
            <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b' }}>{totalProducts}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#475569' }}>🏷️ برچسب</span>
            <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b' }}>{lowStockCount}</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <button 
              onClick={() => goToPage(1)} 
              disabled={currentPage === 1}
              style={{
                padding: '4px 8px',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                background: 'white',
                cursor: currentPage === 1 ? 'default' : 'pointer',
                opacity: currentPage === 1 ? 0.5 : 1,
                fontSize: '12px',
                fontFamily: 'inherit'
              }}
            >
              ⟪
            </button>
            <button 
              onClick={() => goToPage(currentPage - 1)} 
              disabled={currentPage === 1}
              style={{
                padding: '4px 8px',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                background: 'white',
                cursor: currentPage === 1 ? 'default' : 'pointer',
                opacity: currentPage === 1 ? 0.5 : 1,
                fontSize: '12px',
                fontFamily: 'inherit'
              }}
            >
              ‹
            </button>
            <span style={{ fontSize: '13px', color: '#1e293b', padding: '0 8px', fontFamily: 'inherit' }}>
              صفحه {currentPage} از {totalPages || 1}
            </span>
            <button 
              onClick={() => goToPage(currentPage + 1)} 
              disabled={currentPage === totalPages || totalPages === 0}
              style={{
                padding: '4px 8px',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                background: 'white',
                cursor: currentPage === totalPages || totalPages === 0 ? 'default' : 'pointer',
                opacity: currentPage === totalPages || totalPages === 0 ? 0.5 : 1,
                fontSize: '12px',
                fontFamily: 'inherit'
              }}
            >
              ›
            </button>
            <button 
              onClick={() => goToPage(totalPages)} 
              disabled={currentPage === totalPages || totalPages === 0}
              style={{
                padding: '4px 8px',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                background: 'white',
                cursor: currentPage === totalPages || totalPages === 0 ? 'default' : 'pointer',
                opacity: currentPage === totalPages || totalPages === 0 ? 0.5 : 1,
                fontSize: '12px',
                fontFamily: 'inherit'
              }}
            >
              ⟫
            </button>
          </div>
          
          <select 
            value={itemsPerPage} 
            onChange={changeItemsPerPage}
            style={{
              padding: '4px 8px',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              fontSize: '12px',
              background: 'white',
              fontFamily: 'inherit'
            }}
          >
            <option value={5}>۵</option>
            <option value={10}>۱۰</option>
            <option value={20}>۲۰</option>
            <option value={50}>۵۰</option>
          </select>
          <span style={{ fontSize: '12px', color: '#94a3b8', fontFamily: 'inherit' }}>/ صفحه</span>
        </div>
      </div>
      
      {/* منوی dropdown */}
      {openMenuId !== null && (
        <div className="fixed-dropdown" style={{
          position: 'fixed',
          top: menuPosition.top,
          left: menuPosition.left,
          zIndex: 9999,
          background: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          minWidth: '160px',
          overflow: 'hidden'
        }}>
          {(() => {
            const product = products.find(p => p.id === openMenuId);
            if (!product) return null;
            return (
              <>
                <button onClick={() => { showProductCardex(product); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  📊 مشاهده کاردکس
                </button>
                <button onClick={() => { handleQuickInventory(product); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  📋 انبارگردانی سریع
                </button>
                <button onClick={() => { setSelected(product); setModal('edit'); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  ✏️ ویرایش
                </button>
                <button onClick={() => { removeProduct(product); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer', color: 'red', fontFamily: 'inherit' }}>
                  🗑️ حذف
                </button>
              </>
            );
          })()}
        </div>
      )}
      
      {showQuickInventory && selectedProductForInventory && (
        <QuickInventoryModal
          product={selectedProductForInventory}
          onClose={() => {
            setShowQuickInventory(false);
            setSelectedProductForInventory(null);
          }}
          onSuccess={() => {
            onChanged();
            setShowQuickInventory(false);
            setSelectedProductForInventory(null);
          }}
        />
      )}
      
      {modal && (
        <ProductModal
          product={modal === 'edit' ? selected : null}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
      
      {showCardex && selected && (
        <ProductCardex
          product={selected}
          transactions={cardexTransactions}
          onClose={() => setShowCardex(false)}
        />
      )}
    </>
  );
}