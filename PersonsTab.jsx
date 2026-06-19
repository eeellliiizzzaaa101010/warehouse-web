import { useState, useEffect } from 'react';
import { api } from '../api';

export default function PersonsTab({ refreshKey, onChanged }) {
  const [persons, setPersons] = useState([]);
  const [filteredPersons, setFilteredPersons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'customer',
    phone: '',
    address: ''
  });

  useEffect(() => {
    loadPersons();
  }, [refreshKey]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPersons(persons);
    } else {
      const filtered = persons.filter(p =>
        p.name?.includes(searchTerm) ||
        p.phone?.includes(searchTerm) ||
        p.address?.includes(searchTerm) ||
        (p.type === 'customer' ? 'مشتری' : 'تامین‌کننده')?.includes(searchTerm)
      );
      setFilteredPersons(filtered);
    }
  }, [searchTerm, persons]);

  const loadPersons = async () => {
    try {
      const data = await api.persons?.list() || [];
      setPersons(data);
      setFilteredPersons(data);
    } catch (error) {
      console.error('خطا در دریافت اشخاص:', error);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert('لطفاً نام شخص را وارد کنید');
      return;
    }

    try {
      if (editingPerson) {
        await api.persons?.update(editingPerson.id, formData);
      } else {
        await api.persons?.create(formData);
      }
      setShowModal(false);
      setEditingPerson(null);
      setFormData({ name: '', type: 'customer', phone: '', address: '' });
      onChanged();
      loadPersons();
    } catch (error) {
      console.error('خطا در ذخیره شخص:', error);
      alert('خطا در ذخیره شخص');
    }
  };

  const handleDelete = async () => {
    try {
      await api.persons?.remove(selectedPerson.id);
      setShowDeleteConfirm(false);
      setSelectedPerson(null);
      onChanged();
      loadPersons();
    } catch (error) {
      console.error('خطا در حذف شخص:', error);
      alert('خطا در حذف شخص');
    }
  };

  const handleEdit = (person) => {
    setEditingPerson(person);
    setFormData({
      name: person.name || '',
      type: person.type || 'customer',
      phone: person.phone || '',
      address: person.address || ''
    });
    setShowModal(true);
  };

  const getTypeLabel = (type) => {
    switch(type) {
      case 'customer': return 'مشتری';
      case 'supplier': return 'تامین‌کننده';
      case 'both': return 'هر دو';
      default: return 'مشتری';
    }
  };

  return (
    <div className="persons-container">
      
      {/* نوار ابزار */}
      <div className="persons-toolbar">
        <button className="btn-new" onClick={() => {
          setEditingPerson(null);
          setFormData({ name: '', type: 'customer', phone: '', address: '' });
          setShowModal(true);
        }}>+ شخص جدید</button>
        
        <div className="search-box">
          <input 
            type="text" 
            className="search-input"
            placeholder="جستجو در اشخاص ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      <div className="table-container">
        <table className="persons-table">
          <thead>
            <tr>
              <th>نام</th>
              <th>نوع</th>
              <th>تلفن</th>
              <th>آدرس</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {filteredPersons.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-state">
                  {searchTerm ? 'نتیجه‌ای برای جستجو یافت نشد' : 'هیچ شخصی وجود ندارد'}
                </td>
              </tr>
            ) : (
              filteredPersons.map(person => (
                <tr key={person.id}>
                  <td>{person.name}</td>
                  <td>{getTypeLabel(person.type)}</td>
                  <td>{person.phone || '-'}</td>
                  <td>{person.address || '-'}</td>
                  <td className="actions-cell">
                    <div className="action-buttons">
                      <button className="btn-edit" onClick={() => handleEdit(person)}>
                        ✏️
                      </button>
                      <button className="btn-delete" onClick={() => {
                        setSelectedPerson(person);
                        setShowDeleteConfirm(true);
                      }}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>مجموع {filteredPersons.length} رکورد</span>
        <span>{filteredPersons.length} / صفحه</span>
      </div>

      {/* مودال افزودن/ویرایش شخص */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content modal-person-form" onClick={e => e.stopPropagation()}>
            <h3>{editingPerson ? 'ویرایش شخص' : 'شخص جدید'}</h3>
            
            <div className="form-group">
              <label>نام <span className="required-star">*</span></label>
              <input 
                type="text" 
                placeholder="نام شخص"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            
            <div className="form-group">
              <label>نوع</label>
              <select 
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <option value="customer">مشتری</option>
                <option value="supplier">تامین‌کننده</option>
                <option value="both">هر دو</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>شماره تلفن</label>
              <input 
                type="text" 
                placeholder="شماره تلفن"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            
            <div className="form-group">
              <label>آدرس</label>
              <textarea 
                placeholder="آدرس"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                rows="2"
              />
            </div>
            
            <div className="modal-buttons">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>انصراف</button>
              <button className="btn-save" onClick={handleSave}>ذخیره</button>
            </div>
          </div>
        </div>
      )}

      {/* مودال تأیید حذف */}
      {showDeleteConfirm && selectedPerson && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content modal-delete" onClick={e => e.stopPropagation()}>
            <h3>آیا از حذف این شخص اطمینان دارید؟</h3>
            <p className="delete-person-name">{selectedPerson.name}</p>
            <div className="modal-buttons">
              <button className="btn-danger" onClick={handleDelete}>بله</button>
              <button className="btn-cancel" onClick={() => setShowDeleteConfirm(false)}>خیر</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}