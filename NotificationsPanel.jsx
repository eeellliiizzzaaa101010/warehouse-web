import { useState, useEffect } from 'react';
import { api } from '../api';
import moment from 'moment-jalaali';

export default function NotificationsPanel({ onClose, onFilterProduct }) {
  const [warnings, setWarnings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadWarnings = async () => {
      try {
        const products = await api.products.list();
        
        const lowStock = products.filter(p => p.quantity < (p.minStockThreshold || 10));
        const lowStockWarnings = lowStock.map(p => ({
          type: 'lowStock',
          label: 'کمبود موجودی',
          product: p,
          icon: '⚠️',
          detail: `${p.name} - موجودی ${p.quantity?.toFixed(2) || 0} / نقطه سفارش ${p.minStockThreshold || 10}`
        }));

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const nearExpiry = products
          .filter(p => p.expiryDate)
          .filter(p => {
            const expiry = new Date(p.expiryDate);
            expiry.setHours(0, 0, 0, 0);
            const diffTime = expiry.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays >= 0 && diffDays <= 30;
          })
          .map(p => {
            const expiry = new Date(p.expiryDate);
            expiry.setHours(0, 0, 0, 0);
            const diffTime = expiry.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const expiryDateStr = formatDate(p.expiryDate);
            
            return {
              type: 'nearExpiry',
              label: 'نزدیک انقضا',
              product: p,
              icon: '📅',
              detail: `${p.name} - انقضا: ${expiryDateStr} (${diffDays} روز)`
            };
          });

        setWarnings([...lowStockWarnings, ...nearExpiry]);
      } catch (error) {
        console.error('خطا در دریافت هشدارها:', error);
      } finally {
        setLoading(false);
      }
    };
    loadWarnings();
  }, []);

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

  const handleViewProduct = (product) => {
    onClose();
    if (onFilterProduct) {
      onFilterProduct(product.name);
    }
  };

  const groupedWarnings = warnings.reduce((acc, item) => {
    const key = item.type === 'lowStock' ? 'کمبود موجودی' : 'نزدیک انقضا';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="notifications-overlay" onClick={onClose}>
        <div className="notifications-panel" onClick={e => e.stopPropagation()}>
          <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>در حال بارگذاری...</div>
        </div>
      </div>
    );
  }

  const lowStockCount = groupedWarnings['کمبود موجودی']?.length || 0;
  const nearExpiryCount = groupedWarnings['نزدیک انقضا']?.length || 0;

  return (
    <div className="notifications-overlay" onClick={onClose}>
      <div className="notifications-panel" onClick={e => e.stopPropagation()}>
        <div className="notifications-header">
          <h3>🔔 جزئیات هشدارها</h3>
          <button className="notifications-close" onClick={onClose}>✕</button>
        </div>
        <div className="notifications-body">
          
          <div className="notification-group">
            <div className="notification-group-header">
              <span className="group-icon">⚠️</span>
              <span className="group-label">کمبود موجودی</span>
              <span className="group-count">({lowStockCount})</span>
            </div>
            {lowStockCount === 0 ? (
              <div className="notification-empty">موردی ندارد</div>
            ) : (
              groupedWarnings['کمبود موجودی']?.map((item, idx) => (
                <div key={idx} className={`notification-item ${item.type}`}>
                  <span className="notification-detail">{item.detail}</span>
                  <button 
                    className="notification-view-btn"
                    onClick={() => handleViewProduct(item.product)}
                  >
                    مشاهده
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="notification-group">
            <div className="notification-group-header">
              <span className="group-icon">📅</span>
              <span className="group-label">نزدیک انقضا</span>
              <span className="group-count">({nearExpiryCount})</span>
            </div>
            {nearExpiryCount === 0 ? (
              <div className="notification-empty">موردی ندارد</div>
            ) : (
              groupedWarnings['نزدیک انقضا']?.map((item, idx) => (
                <div key={idx} className={`notification-item ${item.type}`}>
                  <span className="notification-detail">{item.detail}</span>
                  <button 
                    className="notification-view-btn"
                    onClick={() => handleViewProduct(item.product)}
                  >
                    مشاهده
                  </button>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
}