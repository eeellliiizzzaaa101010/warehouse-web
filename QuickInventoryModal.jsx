import { useState } from 'react';

export default function QuickInventoryModal({ product, onClose, onSuccess }) {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert(`انبارگردانی سریع برای "${product.name}" با موفقیت ثبت شد`);
      onSuccess();
      onClose();
    } catch (error) {
      alert('خطا در ثبت انبارگردانی');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content quick-inventory-modal" onClick={e => e.stopPropagation()}>
        
        <div className="quick-inventory-header">
          <h3>انبارگردانی سریع - {product.name}</h3>
          <button className="quick-inventory-close" onClick={onClose}>✕</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="quick-inventory-body">
            <div className="quick-inventory-field">
              <label>موجودی فعلی</label>
              <div className="quick-inventory-value">{product.quantity?.toFixed(2) || '0.00'}</div>
            </div>
            
            <div className="quick-inventory-field">
              <label>یادداشت (اختیاری)</label>
              <input 
                type="text" 
                placeholder="یادداشت (اختیاری)" 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="quick-inventory-input"
              />
            </div>
          </div>
          
          <div className="quick-inventory-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              انصراف
            </button>
            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? 'در حال ثبت...' : 'ثبت اصلاح موجودی'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}