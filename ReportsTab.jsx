import { useState } from 'react';
import { api, monthStart, today } from '../api';
import PersianDatePicker from './PersianDatePicker';
import moment from 'moment-jalaali';

moment.loadPersian({ dialect: 'persian-modern' });

export default function ReportsTab({ refreshKey }) {
  const [from, setFrom] = useState(monthStart());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState([]);
  const [mode, setMode] = useState('movement');
  const [error, setError] = useState('');

  const loadMovement = async () => {
    try {
      const data = await api.transactions.movement(from, to);
      const dataWithJalali = data.map(item => ({
        ...item,
        transDateJalali: item.transDate ? moment(item.transDate).format('jYYYY-jMM-jDD') : ''
      }));
      setRows(dataWithJalali);
      setMode('movement');
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  const loadLowStock = async () => {
    try {
      const data = await api.products.lowStock();
      setRows(data);
      setMode('low');
      setError('');
      alert(`${data.length} کالا کم‌موجود یافت شد`);
    } catch (e) {
      setError(e.message);
    }
  };

  const downloadCSV = () => {
    if (rows.length === 0) return alert('ابتدا گزارش را بارگذاری کنید');
    const url = mode === 'movement'
      ? api.exportUrl(`/api/export/movement.csv?from=${from}&to=${to}`)
      : api.exportUrl('/api/export/low-stock.csv');
    window.open(url, '_blank');
  };

  return (
    <>
      <div className="toolbar">
        <label>از تاریخ (شمسی):</label>
        <PersianDatePicker value={from} onChange={setFrom} />
        <label>تا تاریخ (شمسی):</label>
        <PersianDatePicker value={to} onChange={setTo} />
        <button type="button" className="btn btn-primary" onClick={loadMovement}>نمایش گردش</button>
        <button type="button" className="btn btn-outline" onClick={loadLowStock}>گزارش کم‌موجود</button>
        <button type="button" className="btn btn-outline" onClick={downloadCSV} disabled={rows.length === 0}>خروجی CSV</button>
      </div>
      {error && <p className="error-msg">{error}</p>}
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            {mode === 'movement' ? (
              <tr>
                <th>تاریخ (شمسی)</th>
                <th>نوع</th>
                <th>کد</th>
                <th>نام</th>
                <th>تعداد</th>
                <th>طرف</th>
                <th>فاکتور</th>
                <th>توضیح</th>
              </tr>
            ) : (
              <tr>
                <th>کد</th>
                <th>نام</th>
                <th>دسته</th>
                <th>موجودی</th>
                <th>قفسه</th>
              </tr>
            )}
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty">گزارشی بارگذاری کنید</td>
              </tr>
            ) : mode === 'movement' ? (
              rows.map((r, idx) => (
                <tr key={idx}>
                  <td>{r.transDateJalali}</td>
                  <td>{r.transTypeLabel}</td>
                  <td>{r.productCode}</td>
                  <td>{r.productName}</td>
                  <td>{r.quantity}</td>
                  <td>{r.party}</td>
                  <td>{r.invoiceNo}</td>
                  <td>{r.note}</td>
                </tr>
              ))
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="low-stock">
                  <td>{r.code}</td>
                  <td>{r.name}</td>
                  <td>{r.category}</td>
                  <td>{r.quantity}</td>
                  <td>{r.shelfLocation}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}