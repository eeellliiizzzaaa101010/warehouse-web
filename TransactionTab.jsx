import { useCallback, useEffect, useState } from 'react';
import { api, today } from '../api';
import PersianDatePicker from './PersianDatePicker';

export default function TransactionTab({ type, refreshKey, onChanged }) {
  const isIn = type === 'IN';
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    productId: '',
    transDate: today(),
    quantity: '',
    party: '',
    invoiceNo: '',
    note: '',
  });
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const plist = await api.products.list();
      setProducts(plist);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.productId) return alert('کالا را انتخاب کنید');
    try {
      const body = {
        productId: Number(form.productId),
        transDate: form.transDate,
        quantity: Number(form.quantity),
        party: form.party,
        invoiceNo: form.invoiceNo,
        note: form.note,
      };
      if (isIn) await api.transactions.in(body);
      else await api.transactions.out(body);
      alert(isIn ? 'ورود ثبت شد' : 'خروج ثبت شد');
      setForm((f) => ({ ...f, quantity: '', party: '', invoiceNo: '', note: '' }));
      onChanged();
      await load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="form-card">
      <h3>{isIn ? '📥 ورود کالا به انبار' : '📤 خروج کالا از انبار'}</h3>
      <form onSubmit={submit}>
        <div className="inline-form">
          <div className="inline-field">
            <label>کالا *</label>
            <select value={form.productId} onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))} required>
              <option value="">-- انتخاب --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {`${p.code} — ${p.name} (موجودی: ${p.quantity})`}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-field">
            <label>تاریخ (شمسی)</label>
            <PersianDatePicker
              value={form.transDate}
              onChange={(date) => setForm((f) => ({ ...f, transDate: date }))}
            />
          </div>

          <div className="inline-field">
            <label>تعداد *</label>
            <input type="number" min="0.001" step="any" value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))} required />
          </div>

          <div className="inline-field">
            <label>{isIn ? 'تأمین‌کننده' : 'مشتری / دلیل'}</label>
            <input value={form.party} onChange={(e) => setForm((f) => ({ ...f, party: e.target.value }))} />
          </div>

          <div className="inline-field">
            <label>شماره فاکتور</label>
            <input value={form.invoiceNo} onChange={(e) => setForm((f) => ({ ...f, invoiceNo: e.target.value }))} />
          </div>

          <div className="inline-field">
            <label>توضیح</label>
            <input value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} />
          </div>

          <div className="inline-field">
            <button type="submit" className="btn btn-primary">ثبت تراکنش</button>
          </div>
        </div>
        {error && <p className="error-msg">{error}</p>}
      </form>
    </div>
  );
}