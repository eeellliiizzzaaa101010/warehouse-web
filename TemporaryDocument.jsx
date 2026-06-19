import { useState } from 'react';
import moment from 'moment-jalaali';

moment.loadPersian({ dialect: 'persian-modern' });

export default function TemporaryDocument({ onSave, onClose }) {
  const [doc, setDoc] = useState({
    type: 'IN',
    party: '',
    date: moment().format('jYYYY-jMM-jDD'),
    description: '',
    items: [{ id: 1, productId: '', productName: '', quantity: 1, note: '' }]
  });

  const addItem = () => {
    const newId = Math.max(...doc.items.map(i => i.id), 0) + 1;
    setDoc({ ...doc, items: [...doc.items, { id: newId, productId: '', productName: '', quantity: 1, note: '' }] });
  };

  const removeItem = (id) => {
    if (doc.items.length === 1) return;
    setDoc({ ...doc, items: doc.items.filter(i => i.id !== id) });
  };

  const updateItem = (id, field, value) => {
    setDoc({
      ...doc,
      items: doc.items.map(i => i.id === id ? { ...i, [field]: value } : i)
    });
  };

  const submit = () => {
    onSave(doc);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ width: '800px', maxWidth: '95%' }} onClick={(e) => e.stopPropagation()}>
        <h2>سند موقت جدید</h2>
        
        <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '20px' }}>
          <div>
            <label>نوع سند</label>
            <select value={doc.type} onChange={(e) => setDoc({ ...doc, type: e.target.value })}>
              <option value="IN">سند ورود</option>
              <option value="OUT">سند خروج</option>
            </select>
          </div>
          <div>
            <label>تأمین‌کننده / مشتری</label>
            <input 
              type="text" 
              value={doc.party} 
              onChange={(e) => setDoc({ ...doc, party: e.target.value })}
              placeholder={doc.type === 'IN' ? 'نام تأمین‌کننده' : 'نام مشتری'}
            />
          </div>
          <div>
            <label>تاریخ سند</label>
            <input 
              type="text" 
              value={doc.date} 
              onChange={(e) => setDoc({ ...doc, date: e.target.value })}
              placeholder="1404-03-14"
              dir="ltr"
            />
          </div>
          <div>
            <label>شرح</label>
            <input 
              type="text" 
              value={doc.description} 
              onChange={(e) => setDoc({ ...doc, description: e.target.value })}
            />
          </div>
        </div>

        <h4>اقلام سند</h4>
        <div className="table-container">
          <table style={{ fontSize: '13px' }}>
            <thead>
              <tr><th>#</th><th>کالا</th><th>تعداد</th><th>یادداشت</th><th>عملیات</th></tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <input 
                      type="text" 
                      placeholder="کد یا نام کالا"
                      value={item.productName}
                      onChange={(e) => updateItem(item.id, 'productName', e.target.value)}
                      style={{ width: '150px' }}
                    />
                  </td>
                  <td>
                    <input 
                      type="number" 
                      min="0.001" 
                      step="any" 
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value))}
                      style={{ width: '80px' }}
                    />
                  </td>
                  <td>
                    <input 
                      type="text" 
                      placeholder="توضیح"
                      value={item.note}
                      onChange={(e) => updateItem(item.id, 'note', e.target.value)}
                      style={{ width: '120px' }}
                    />
                  </td>
                  <td>
                    <button type="button" onClick={() => removeItem(item.id)} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <button type="button" className="btn btn-outline" onClick={addItem} style={{ marginTop: '10px' }}>➕ افزودن ردیف</button>
        
        <div className="modal-actions" style={{ marginTop: '20px' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>انصراف</button>
          <button type="button" className="btn btn-primary" onClick={submit}>ثبت سند</button>
        </div>
      </div>
    </div>
  );
}