import { useState } from 'react';
import GlobalSearch from './GlobalSearch';
import NotificationsPanel from './NotificationsPanel';

export default function HeaderActions({ onThemeToggle, isDark, onZoomIn, onZoomOut, onResetZoom }) {
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const [warningCount, setWarningCount] = useState(3);

  return (
    <>
      <div className="header-actions">
        {/* دکمه بازگشت */}
        <button className="header-action-btn" onClick={() => window.history.back()} title="بازگشت">
          ↩️
        </button>
        
        {/* دکمه جستجوی سراسری */}
        <button className="header-action-btn" onClick={() => setShowSearch(true)} title="جستجوی سراسری">
          🔍
        </button>
        
        {/* دکمه هشدارها */}
        <button className="header-action-btn notification-btn" onClick={() => setShowNotifications(true)} title="هشدارها">
          🔔
          {warningCount > 0 && <span className="notification-badge">{warningCount}</span>}
        </button>
        
        {/* دکمه بزرگ/کوچک کردن متن */}
        <div className="zoom-wrapper">
          <button className="header-action-btn" onClick={() => setShowZoomMenu(!showZoomMenu)} title="بزرگ/کوچک کردن متن">
            🔤
          </button>
          {showZoomMenu && (
            <div className="zoom-dropdown">
              <button onClick={onZoomIn}>🔍+ بزرگ‌تر</button>
              <button onClick={onZoomOut}>🔍− کوچک‌تر</button>
              <button onClick={onResetZoom}>↺ اندازه پیش‌فرض</button>
            </div>
          )}
        </div>
        
        {/* دکمه حالت تاریک */}
        <button className="header-action-btn" onClick={onThemeToggle} title={isDark ? 'حالت روشن' : 'حالت تاریک'}>
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>

      {showSearch && <GlobalSearch onClose={() => setShowSearch(false)} />}
      {showNotifications && <NotificationsPanel onClose={() => setShowNotifications(false)} />}
    </>
  );
}