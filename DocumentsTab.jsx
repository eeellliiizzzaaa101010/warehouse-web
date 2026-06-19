import { useState, useEffect } from 'react';
import { api, toJalali } from '../api';
import DocumentForm from './DocumentForm';

export default function DocumentsTab({ refreshKey, onChanged }) {
  const [documents, setDocuments] = useState([]);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  
  // State برای مرتب‌سازی (مثل ProductsTab)
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  useEffect(() => {
    loadDocuments();
  }, [refreshKey]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredDocuments(documents);
    } else {
      const filtered = documents.filter(doc => 
        doc.documentNumber?.includes(searchTerm) ||
        doc.description?.includes(searchTerm) ||
        doc.person?.includes(searchTerm) ||
        doc.documentType?.includes(searchTerm)
      );
      setFilteredDocuments(filtered);
    }
  }, [searchTerm, documents]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openMenuId !== null && !event.target.closest('.fixed-dropdown') && !event.target.closest('.menu-trigger')) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId]);

  const loadDocuments = async () => {
    try {
      const data = await api.documents.list();
      setDocuments(data || []);
      setFilteredDocuments(data || []);
    } catch (error) {
      console.error('خطا در دریافت اسناد:', error);
    }
  };

  // توابع مرتب‌سازی (مثل ProductsTab)
  const handleSortAsc = (field) => {
    if (sortField === field && sortOrder === 'asc') {
      setSortField(null);
      setSortOrder(null);
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleSortDesc = (field) => {
    if (sortField === field && sortOrder === 'desc') {
      setSortField(null);
      setSortOrder(null);
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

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

  // مرتب‌سازی اسناد
  const getSortedDocuments = () => {
    if (!sortField || !sortOrder) return filteredDocuments;
    
    const sorted = [...filteredDocuments];
    sorted.sort((a, b) => {
      let aVal, bVal;
      
      switch(sortField) {
        case 'documentNumber':
          aVal = parseInt(a.documentNumber) || 0;
          bVal = parseInt(b.documentNumber) || 0;
          break;
        case 'documentType':
          aVal = a.documentType || '';
          bVal = b.documentType || '';
          break;
        case 'person':
          aVal = a.person || '';
          bVal = b.person || '';
          break;
        case 'date':
          aVal = new Date(a.date) || 0;
          bVal = new Date(b.date) || 0;
          break;
        case 'description':
          aVal = a.description || '';
          bVal = b.description || '';
          break;
        default:
          return 0;
      }
      
      if (sortField === 'documentNumber' || sortField === 'date') {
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

  const handleDelete = async (id) => {
    try {
      await api.documents.remove(id);
      setShowDeleteConfirm(false);
      setSelectedDoc(null);
      onChanged();
    } catch (error) {
      console.error('خطا در حذف:', error);
      alert('خطا در حذف سند. لطفاً دوباره تلاش کنید.');
    }
  };

  const handleEdit = (doc) => {
    setEditingDoc(doc);
    setShowEditModal(true);
    setOpenMenuId(null);
  };

  const handleViewDetails = (doc) => {
    setSelectedDoc(doc);
    setShowDetailModal(true);
    setOpenMenuId(null);
  };

  const handlePrint = (doc) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html dir="rtl">
      <head>
        <title>چاپ سند ${doc.documentNumber}</title>
        <style>
          body { font-family: 'Vazirmatn', sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .info { margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
          th { background: #f5f5f5; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>سند ${doc.documentType} شماره ${doc.documentNumber}</h2>
          <p>تاریخ: ${toJalali(doc.date)}</p>
        </div>
        <div class="info">
          <p><strong>شرح:</strong> ${doc.description}</p>
          <p><strong>شخص:</strong> ${doc.person || '-'}</p>
        </div>
        <div class="footer">
          <div>امضا تحویل‌دهنده: ___________</div>
          <div>امضا تحویل‌گیرنده: ___________</div>
        </div>
        <p style="margin-top: 30px; font-size: 12px;">تاریخ چاپ: ${new Date().toLocaleDateString('fa-IR')}</p>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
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

  const sortedDocuments = getSortedDocuments();

  return (
    <div className="documents-container">
      
      {/* نوار ابزار */}
      <div className="documents-toolbar">
        <button className="btn-new" onClick={() => setShowModal(true)}>+ سند جدید</button>
        
        <div className="search-box">
          <input 
            type="text" 
            className="search-input"
            placeholder="جستجو در اسناد ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      <div className="table-container">
        <table className="documents-table">
          <thead>
            <tr>
              <th>
                شماره سند
                <span style={sortWrapperStyle}>
                  <span onClick={() => handleSortAsc('documentNumber')} style={sortIconStyle('documentNumber', 'asc')}>▲</span>
                  <span onClick={() => handleSortDesc('documentNumber')} style={{ ...sortIconStyle('documentNumber', 'desc'), marginTop: '-2px' }}>▼</span>
                </span>
              </th>
              <th>
                نوع سند
                <span style={sortWrapperStyle}>
                  <span onClick={() => handleSortAsc('documentType')} style={sortIconStyle('documentType', 'asc')}>▲</span>
                  <span onClick={() => handleSortDesc('documentType')} style={{ ...sortIconStyle('documentType', 'desc'), marginTop: '-2px' }}>▼</span>
                </span>
              </th>
              <th>
                شخص
                <span style={sortWrapperStyle}>
                  <span onClick={() => handleSortAsc('person')} style={sortIconStyle('person', 'asc')}>▲</span>
                  <span onClick={() => handleSortDesc('person')} style={{ ...sortIconStyle('person', 'desc'), marginTop: '-2px' }}>▼</span>
                </span>
              </th>
              <th>
                تاریخ
                <span style={sortWrapperStyle}>
                  <span onClick={() => handleSortAsc('date')} style={sortIconStyle('date', 'asc')}>▲</span>
                  <span onClick={() => handleSortDesc('date')} style={{ ...sortIconStyle('date', 'desc'), marginTop: '-2px' }}>▼</span>
                </span>
              </th>
              <th>
                شرح
                <span style={sortWrapperStyle}>
                  <span onClick={() => handleSortAsc('description')} style={sortIconStyle('description', 'asc')}>▲</span>
                  <span onClick={() => handleSortDesc('description')} style={{ ...sortIconStyle('description', 'desc'), marginTop: '-2px' }}>▼</span>
                </span>
              </th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {sortedDocuments.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-state">
                  {searchTerm ? 'نتیجه‌ای برای جستجو یافت نشد' : 'هیچ سندی وجود ندارد'}
                </td>
              </tr>
            ) : (
              sortedDocuments.map(doc => (
                <tr key={doc.id}>
                  <td>{doc.documentNumber}</td>
                  <td className={doc.documentType === 'خروج' ? 'type-out' : 'type-in'}>
                    {doc.documentType}
                  </td>
                  <td>{doc.person || '-'}</td>
                  <td>{toJalali(doc.date)}</td>
                  <td>{doc.description}</td>
                  <td className="actions-cell">
                    <div className="action-buttons">
                      <button className="menu-trigger" onClick={(e) => toggleMenu(doc.id, e)}>⋮</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>مجموع {sortedDocuments.length} رکورد</span>
        <span>{sortedDocuments.length} / صفحه</span>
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
            const doc = documents.find(d => d.id === openMenuId);
            if (!doc) return null;
            return (
              <>
                <button onClick={() => { handleViewDetails(doc); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer' }}>
                  👁️ مشاهده جزئیات
                </button>
                <button onClick={() => { handlePrint(doc); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer' }}>
                  🖨️ چاپ سند
                </button>
                <button onClick={() => { handleEdit(doc); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer' }}>
                  ✏️ ویرایش سند
                </button>
                <button onClick={() => { setSelectedDoc(doc); setShowDeleteConfirm(true); setOpenMenuId(null); }} style={{ display: 'block', width: '100%', padding: '10px 16px', textAlign: 'right', border: 'none', background: 'none', cursor: 'pointer', color: 'red' }}>
                  🗑️ حذف
                </button>
              </>
            );
          })()}
        </div>
      )}

      {/* مودال افزودن سند جدید */}
      {showModal && (
        <DocumentForm
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            onChanged();
            setShowModal(false);
          }}
        />
      )}

      {/* مودال ویرایش سند */}
      {showEditModal && editingDoc && (
        <DocumentForm
          editDoc={editingDoc}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            onChanged();
            setShowEditModal(false);
          }}
        />
      )}

      {/* مودال مشاهده جزئیات */}
      {showDetailModal && selectedDoc && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content modal-details" onClick={e => e.stopPropagation()}>
            <h3>جزئیات سند {selectedDoc.documentType} شماره {selectedDoc.documentNumber}</h3>
            <p><strong>شماره:</strong> {selectedDoc.documentNumber}</p>
            <p><strong>شرح:</strong> {selectedDoc.description}</p>
            <p><strong>تاریخ:</strong> {toJalali(selectedDoc.date)}</p>
            <p><strong>شخص:</strong> {selectedDoc.person || '-'}</p>
            <p><strong>نوع سند:</strong> {selectedDoc.documentType}</p>
            
            <div className="modal-buttons">
              <button className="btn-print" onClick={() => {
                handlePrint(selectedDoc);
                setShowDetailModal(false);
              }}>🖨️ چاپ</button>
              <button className="btn-cancel" onClick={() => setShowDetailModal(false)}>بستن</button>
            </div>
          </div>
        </div>
      )}

      {/* مودال تأیید حذف */}
      {showDeleteConfirm && selectedDoc && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content modal-delete" onClick={e => e.stopPropagation()}>
            <h3>آیا از حذف این سند اطمینان دارید؟ 😊</h3>
            <p>موجودی کالاها بر اساس این سند اصلاح می‌شود</p>
            <p className="delete-doc-name">{selectedDoc.description}</p>
            <div className="modal-buttons">
              <button className="btn-danger" onClick={() => handleDelete(selectedDoc.id)}>بله</button>
              <button className="btn-cancel" onClick={() => setShowDeleteConfirm(false)}>خیر</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}