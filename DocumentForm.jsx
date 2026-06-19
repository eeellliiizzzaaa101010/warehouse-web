import { useState, useEffect, useRef } from 'react';
import { api, toGregorian, toJalali } from '../api';
import moment from 'moment-jalaali';
import PersianDatePicker from './PersianDatePicker';

export default function DocumentForm({ onClose, onSuccess, editDoc = null }) {
  const [formData, setFormData] = useState({
    documentType: 'IN',
    person: '',
    date: '',
    description: '',
    items: []
  });
  
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [searchProduct, setSearchProduct] = useState('');
  const [searchPerson, setSearchPerson] = useState('');
  const [persons, setPersons] = useState([]);
  const [showPersonModal, setShowPersonModal] = useState(false);
  const [showPersonDropdown, setShowPersonDropdown] = useState(false);
  const [newPerson, setNewPerson] = useState({ name: '', phone: '', address: '', type: 'customer' });
  
  const personDropdownRef = useRef(null);
  const productDropdownRef = useRef(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await api.products.list();
        setProducts(data);
      } catch (error) {
        console.error('خطا در دریافت کالاها:', error);
      }
    };
    const loadPersons = async () => {
      try {
        const data = await api.persons?.list() || [];
        setPersons(data);
      } catch (error) {
        console.error('خطا در دریافت اشخاص:', error);
      }
    };
    loadProducts();
    loadPersons();
    
    if (editDoc) {
      setFormData({
        documentType: editDoc.documentType === 'خروج' ? 'OUT' : 'IN',
        person: editDoc.person || '',
        date: toJalali(editDoc.date),
        description: editDoc.description || '',
        items: editDoc.items || []
      });
      setSearchPerson(editDoc.person || '');
    }
  }, [editDoc]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (personDropdownRef.current && !personDropdownRef.current.contains(event.target)) {
        setShowPersonDropdown(false);
      }
      if (productDropdownRef.current && !productDropdownRef.current.contains(event.target)) {
        setShowProductDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addItem = () => {
    if (!selectedProduct) {
      alert('لطفاً کالا را انتخاب کنید');
      return;
    }
    if (!quantity || parseFloat(quantity) <= 0) {
      alert('تعداد معتبر وارد کنید');
      return;
    }

    const newItem = {
      id: Date.now(),
      productId: selectedProduct.id,
      productCode: selectedProduct.code,
      productName: selectedProduct.name,
      quantity: parseFloat(quantity),
      note: note
    };

    setFormData({
      ...formData,
      items: [...formData.items, newItem]
    });

    setSelectedProduct(null);
    setQuantity('');
    setNote('');
    setSearchProduct('');
  };

  const removeItem = (itemId) => {
    setFormData({
      ...formData,
      items: formData.items.filter(item => item.id !== itemId)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.person.trim()) {
      alert('لطفاً تامین‌کننده را انتخاب کنید');
      return;
    }
    if (!formData.date.trim()) {
      alert('لطفاً تاریخ سند را وارد کنید');
      return;
    }
    if (formData.items.length === 0) {
      alert('حداقل یک کالا به سند اضافه کنید');
      return;
    }

    const body = {
      documentType: formData.documentType,
      person: formData.person,
      date: toGregorian(formData.date),
      description: formData.description,
      items: formData.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        note: item.note
      }))
    };

    try {
      if (editDoc) {
        await api.documents.update(editDoc.id, body);
      } else {
        await api.documents.create(body);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error('خطا در ثبت سند:', error);
      alert('خطا در ثبت سند');
    }
  };

  const handleAddPerson = async () => {
    if (!newPerson.name) {
      alert('لطفاً نام شخص را وارد کنید');
      return;
    }
    try {
      if (api.persons?.create) {
        const created = await api.persons.create(newPerson);
        setPersons([...persons, created]);
        setFormData({ ...formData, person: created.name });
        setSearchPerson(created.name);
      } else {
        setFormData({ ...formData, person: newPerson.name });
        setSearchPerson(newPerson.name);
      }
      setShowPersonModal(false);
      setNewPerson({ name: '', phone: '', address: '', type: 'customer' });
    } catch (error) {
      console.error('خطا در ایجاد شخص:', error);
      alert('خطا در ایجاد شخص');
    }
  };

  const selectPerson = (person) => {
    setSearchPerson(person.name);
    setFormData({ ...formData, person: person.name });
    setShowPersonDropdown(false);
  };

  const selectProduct = (product) => {
    setSelectedProduct(product);
    setSearchProduct(`${product.code} - ${product.name}`);
    setShowProductDropdown(false);
  };

  const filteredProducts = products.filter(p =>
    p.name?.includes(searchProduct) ||
    p.code?.includes(searchProduct)
  );

  const filteredPersons = persons.filter(p =>
    p.name?.includes(searchPerson) &&
    (formData.documentType === 'IN' ? p.type === 'supplier' || p.type === 'both' : p.type === 'customer' || p.type === 'both')
  );

  return (
    <div className="document-form-modal">
      <div className="document-form-container">
        
        <button type="button" className="btn-back" onClick={onClose}>
          ← بازگشت
        </button>

        <form onSubmit={handleSubmit}>
          <div className="form-row-three">
            <div className="form-group">
              <label>نوع سند <span className="required-star">*</span></label>
              <select 
                value={formData.documentType}
                onChange={(e) => {
                  setFormData({...formData, documentType: e.target.value, person: ''});
                  setSearchPerson('');
                }}
              >
                <option value="IN">سند ورود (افزایش موجودی)</option>
                <option value="OUT">سند خروج (کاهش موجودی)</option>
              </select>
            </div>
            
            <div className="form-group" ref={personDropdownRef}>
              <label>{formData.documentType === 'IN' ? 'تامین‌کننده' : 'مشتری'} <span className="required-star">*</span></label>
              <div className="select-wrapper">
                <div 
                  className="custom-select"
                  onClick={() => setShowPersonDropdown(!showPersonDropdown)}
                >
                  <span className={searchPerson ? '' : 'placeholder'}>
                    {searchPerson || (formData.documentType === 'IN' ? 'انتخاب تامین‌کننده' : 'انتخاب مشتری')}
                  </span>
                  <span className="select-arrow">▼</span>
                </div>
                {showPersonDropdown && (
                  <div className="dropdown-list">
                    {filteredPersons.length > 0 ? (
                      filteredPersons.map(p => (
                        <div 
                          key={p.id}
                          className="dropdown-item"
                          onClick={() => selectPerson(p)}
                        >
                          {p.name}
                          {p.phone && <span className="item-detail"> - {p.phone}</span>}
                        </div>
                      ))
                    ) : (
                      <div className="dropdown-empty">هیچ شخصی وجود ندارد</div>
                    )}
                  </div>
                )}
                <button type="button" className="btn-add" onClick={() => setShowPersonModal(true)}>
                  +
                </button>
              </div>
            </div>
            
            <div className="form-group">
              <label>تاریخ سند <span className="required-star">*</span></label>
              <PersianDatePicker
                value={formData.date}
                onChange={(date) => setFormData({...formData, date: date})}
                placeholder="1403-03-14"
              />
            </div>
          </div>

          <div className="form-group-full">
            <label>شرح سند</label>
            <input 
              type="text"
              placeholder="شرح سند"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <h3 className="items-title">اقلام سند</h3>
          
          <div className="add-item-row">
            <div className="product-field" ref={productDropdownRef}>
              <div className="select-wrapper">
                <div 
                  className="custom-select"
                  onClick={() => setShowProductDropdown(!showProductDropdown)}
                >
                  <span className={searchProduct ? '' : 'placeholder'}>
                    {searchProduct || 'انتخاب کالا'}
                  </span>
                  <span className="select-arrow">▼</span>
                </div>
                {showProductDropdown && (
                  <div className="dropdown-list">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map(p => (
                        <div 
                          key={p.id}
                          className="dropdown-item"
                          onClick={() => selectProduct(p)}
                        >
                          {p.code} - {p.name}
                          <span className="item-detail"> (موجودی: {p.quantity})</span>
                        </div>
                      ))
                    ) : (
                      <div className="dropdown-empty">هیچ کالایی وجود ندارد</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <input 
              type="number"
              placeholder="تعداد"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="quantity-input"
            />
            
            <input 
              type="text"
              placeholder="یادداشت"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="note-input"
            />
            
            <button type="button" className="btn-add-item" onClick={addItem}>
              + افزودن کالا
            </button>
          </div>

          {formData.items.length === 0 ? (
            <div className="empty-items">هیچ کالایی اضافه نشده است</div>
          ) : (
            <table className="items-table">
              <thead>
                <tr>
                  <th>کالا</th>
                  <th>تعداد</th>
                  <th>یادداشت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item) => (
                  <tr key={item.id}>
                    <td style={{ textAlign: 'right' }}>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>{item.note || '-'}</td>
                    <td>
                      <button type="button" className="btn-remove" onClick={() => removeItem(item.id)}>
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="form-buttons">
            <button type="button" className="btn-cancel" onClick={onClose}>انصراف</button>
            <button type="submit" className="btn-submit">ثبت سند</button>
          </div>
        </form>
      </div>

      {showPersonModal && (
        <div className="modal-overlay" onClick={() => setShowPersonModal(false)}>
          <div className="modal-content modal-person" onClick={e => e.stopPropagation()}>
            <h3>تعریف شخص جدید</h3>
            
            <div className="form-group">
              <label>نام</label>
              <input 
                type="text" 
                placeholder="نام شخص"
                value={newPerson.name}
                onChange={(e) => setNewPerson({...newPerson, name: e.target.value})}
              />
            </div>
            
            <div className="form-group">
              <label>شماره تلفن</label>
              <input 
                type="text" 
                placeholder="شماره تلفن"
                value={newPerson.phone}
                onChange={(e) => setNewPerson({...newPerson, phone: e.target.value})}
              />
            </div>
            
            <div className="form-group">
              <label>آدرس</label>
              <textarea 
                placeholder="آدرس"
                value={newPerson.address}
                onChange={(e) => setNewPerson({...newPerson, address: e.target.value})}
                rows="2"
              />
            </div>
            
            <div className="form-group">
              <label>نوع</label>
              <select 
                value={newPerson.type}
                onChange={(e) => setNewPerson({...newPerson, type: e.target.value})}
              >
                <option value="customer">مشتری</option>
                <option value="supplier">تامین‌کننده</option>
                <option value="both">هر دو</option>
              </select>
            </div>
            
            <div className="modal-buttons">
              <button className="btn-cancel" onClick={() => setShowPersonModal(false)}>انصراف</button>
              <button className="btn-save" onClick={handleAddPerson}>ذخیره</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}