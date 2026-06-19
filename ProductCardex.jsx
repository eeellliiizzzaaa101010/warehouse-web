import { useState, useEffect } from 'react';
import moment from 'moment-jalaali';

moment.loadPersian({ dialect: 'persian-modern' });

export default function ProductCardex({ product, transactions, onClose }) {
  const [runningBalance, setRunningBalance] = useState([]);

  useEffect(() => {
    let balance = 0;
    const history = [];
    
    const sortedTransactions = [...(transactions || [])].sort((a, b) => {
      return new Date(a.transDate) - new Date(b.transDate);
    });
    
    let totalIn = 0;
    let totalOut = 0;
    sortedTransactions.forEach(t => {
      if (t.transType === 'IN') {
        totalIn += Number(t.quantity);
      } else if (t.transType === 'OUT') {
        totalOut += Number(t.quantity);
      }
    });
    
    const initialQty = (product.quantity || 0) - totalIn + totalOut;
    balance = initialQty;
    
    if (initialQty !== 0) {
      history.push({
        row: 1,
        date: '-',
        type: 'موجودی اولیه',
        description: 'موجودی اولیه',
        in: initialQty,
        out: '-',
        balance: balance
      });
    }
    
    let row = history.length + 1;
    sortedTransactions.forEach(t => {
      if (t.transType === 'IN') {
        balance += Number(t.quantity);
        history.push({
          row: row++,
          date: t.transDate ? moment(t.transDate).format('jYYYY-jMM-jDD') : '-',
          type: 'ورود',
          description: t.note || t.description || `طبق سند شماره ${t.invoiceNo || '-'}`,
          in: t.quantity,
          out: '-',
          balance: balance
        });
      } else if (t.transType === 'OUT') {
        balance -= Number(t.quantity);
        history.push({
          row: row++,
          date: t.transDate ? moment(t.transDate).format('jYYYY-jMM-jDD') : '-',
          type: 'خروج',
          description: t.note || t.description || `طبق سند شماره ${t.invoiceNo || '-'}`,
          in: '-',
          out: t.quantity,
          balance: balance
        });
      }
    });

    setRunningBalance(history);
  }, [product, transactions]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ width: '800px', maxWidth: '95%' }} onClick={(e) => e.stopPropagation()}>
        <div className="cardex-content">
          {/* هدر کاردکس - یک خط با فونت یکسان */}
          <div style={{ 
            textAlign: 'center', 
            marginBottom: '24px', 
            borderBottom: '2px solid #e2e8f0', 
            paddingBottom: '16px' 
          }}>
            <div style={{ 
              fontSize: '16px', 
              fontWeight: '500', 
              color: '#1e293b'
            }}>
              کاردکس — {product.name} (کد {product.code}) ؛ گروه: {product.category || '-'} ؛ موجودی فعلی: {product.quantity}
            </div>
          </div>

          {/* جدول ریز تراکنش‌ها */}
          <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>ریز تراکنش‌ها</h4>
          <div className="table-container" style={{ marginBottom: '20px' }}>
            <table style={{ fontSize: '12px', width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ padding: '10px' }}>ردیف</th>
                  <th style={{ padding: '10px' }}>تاریخ</th>
                  <th style={{ padding: '10px' }}>نوع عملیات</th>
                  <th style={{ padding: '10px' }}>شرح</th>
                  <th style={{ padding: '10px' }}>ورود</th>
                  <th style={{ padding: '10px' }}>خروج</th>
                  <th style={{ padding: '10px' }}>موجودی</th>
                </tr>
              </thead>
              <tbody>
                {runningBalance.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                      هیچ تراکنشی برای این کالا یافت نشد
                    </td>
                  </tr>
                ) : (
                  runningBalance.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '8px', textAlign: 'center' }}>{item.row}</td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>{item.date}</td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>{item.type}</td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>{item.description}</td>
                      <td style={{ padding: '8px', textAlign: 'center', color: '#10b981' }}>{item.in !== '-' ? item.in : '-'}</td>
                      <td style={{ padding: '8px', textAlign: 'center', color: '#ef4444' }}>{item.out !== '-' ? item.out : '-'}</td>
                      <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>{item.balance}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc' }}>
                  <td colSpan="6" style={{ padding: '10px', textAlign: 'left', fontWeight: '600' }}>موجودی نهایی</td>
                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#10b981' }}>{product.quantity}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* فوتر با دو طرف */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            paddingTop: '12px', 
            borderTop: '1px solid #e2e8f0',
            marginTop: '8px'
          }}>
            {/* سمت چپ - نقطه سفارش و تاریخ انقضا */}
            <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
              <span>📍 نقطه سفارش: <strong style={{ color: '#1e293b' }}>{product.minStockThreshold || 0}</strong></span>
              <span>📅 تاریخ انقضا: <strong style={{ color: '#1e293b' }}>{product.expiryDate || '-'}</strong></span>
            </div>
            
            {/* سمت راست - دکمه‌ها */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-primary" onClick={handlePrint} style={{ padding: '6px 16px' }}>🖨️ چاپ</button>
              <button className="btn btn-outline" onClick={onClose} style={{ padding: '6px 16px' }}>بستن</button>
            </div>
          </div>

          <div style={{ marginTop: '16px', fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>
            تاریخ چاپ: {moment().format('jYYYY-jMM-jDD')}
          </div>
        </div>
      </div>
    </div>
  );
}