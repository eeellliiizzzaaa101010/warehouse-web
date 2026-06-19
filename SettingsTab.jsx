import { useState, useEffect } from 'react';
import { api } from '../api';

export default function SettingsTab({ refreshKey, onChanged }) {
  const [openSection, setOpenSection] = useState(null);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [backupPath, setBackupPath] = useState('');
  const [dbInfo, setDbInfo] = useState({ 
    fileExists: true, 
    connectedUsers: 1, 
    lastBackup: '1404/03/15 - 14:30',
    size: '2.3 MB'
  });

  useEffect(() => {
    loadSettings();
  }, [refreshKey]);

  const loadSettings = async () => {
    try {
      const data = await api.settings.getAll();
      setSettings(data);
      setBackupPath(data.backupPath || '');
      setLoading(false);
    } catch (error) {
      console.error('خطا در دریافت تنظیمات:', error);
      setLoading(false);
    }
  };

  const updateSetting = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    try {
      await api.settings.update(newSettings);
      onChanged();
    } catch (error) {
      console.error('خطا در ذخیره تنظیمات:', error);
    }
  };

  const toggleSection = (section) => {
    if (openSection === section) {
      setOpenSection(null);
    } else {
      setOpenSection(section);
    }
  };

  const handleBackup = async () => {
    alert('گرفتن پشتیبان...');
  };

  const handleClearDatabase = async () => {
    if (confirm('آیا از خالی کردن دیتابیس اطمینان دارید؟ تمام اطلاعات پاک می‌شود!')) {
      alert('دیتابیس خالی شد');
    }
  };

  const handleRestore = async () => {
    alert('بازیابی از پشتیبان...');
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px' }}>در حال بارگذاری...</div>;
  }

  return (
    <div style={{ background: 'white', borderRadius: '16px', width: '100%', padding: '20px' }}>
      
      {/* بخش 1 */}
      <div style={{ marginBottom: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        <button
          onClick={() => toggleSection('warehouse')}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            background: '#f8fafc',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '16px',
            fontWeight: '600',
            color: '#1e293b'
          }}
        >
          <span style={{ fontSize: '14px', color: '#64748b' }}>{openSection === 'warehouse' ? '▼' : '◀'}</span>
          <span>تنظیمات انبار و گزارش‌ها</span>
        </button>
        
        {openSection === 'warehouse' && (
          <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>افزودن به سند موقت از لیست کالا</h3>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="quickAddMode" value="off" checked={settings.quickAddMode === 'off'} onChange={() => updateSetting('quickAddMode', 'off')} /> 
                  خاموش
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="quickAddMode" value="fast" checked={settings.quickAddMode === 'fast'} onChange={() => updateSetting('quickAddMode', 'fast')} /> 
                  ثبت سریع
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="quickAddMode" value="ask" checked={settings.quickAddMode === 'ask'} onChange={() => updateSetting('quickAddMode', 'ask')} /> 
                  پرسش تعداد
                </label>
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>کنترل موجودی سند خروج</h3>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="preventNegativeStock" value="true" checked={settings.preventNegativeStock === 'true'} onChange={() => updateSetting('preventNegativeStock', 'true')} /> 
                  عدم اجازه
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="preventNegativeStock" value="false" checked={settings.preventNegativeStock === 'false'} onChange={() => updateSetting('preventNegativeStock', 'false')} /> 
                  مجاز
                </label>
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>گزارش‌ها (نمایش موجودی صفر و منفی)</h3>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="showZeroNegativeStock" value="true" checked={settings.showZeroNegativeStock === 'true'} onChange={() => updateSetting('showZeroNegativeStock', 'true')} /> 
                  نمایش شود
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="showZeroNegativeStock" value="false" checked={settings.showZeroNegativeStock === 'false'} onChange={() => updateSetting('showZeroNegativeStock', 'false')} /> 
                  نمایش داده نشود
                </label>
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>نمایش اعشار در تعداد</h3>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="showDecimals" value="true" checked={settings.showDecimals === 'true'} onChange={() => updateSetting('showDecimals', 'true')} /> 
                  با اعشار
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="showDecimals" value="false" checked={settings.showDecimals === 'false'} onChange={() => updateSetting('showDecimals', 'false')} /> 
                  بدون اعشار
                </label>
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>تعداد رقم اعشار</h3>
              <input type="number" style={{ width: '100px', padding: '6px 10px', border: '1px solid #e2e8f0', borderRadius: '8px' }} value={settings.decimalPlaces || '2'} onChange={(e) => updateSetting('decimalPlaces', e.target.value)} min="0" max="4" disabled={settings.showDecimals !== 'true'} />
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>هشدار انقضا (روز)</h3>
              <input type="number" style={{ width: '100px', padding: '6px 10px', border: '1px solid #e2e8f0', borderRadius: '8px' }} value={settings.expiryWarningDays || '30'} onChange={(e) => updateSetting('expiryWarningDays', e.target.value)} min="0" />
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>ستون‌های قابل نمایش در لیست کالاها</h3>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="checkbox" checked={settings.showTotalIn === 'true'} onChange={(e) => updateSetting('showTotalIn', e.target.checked ? 'true' : 'false')} /> جمع ورود</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="checkbox" checked={settings.showTotalOut === 'true'} onChange={(e) => updateSetting('showTotalOut', e.target.checked ? 'true' : 'false')} /> جمع خروج</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="checkbox" checked={settings.showCurrentStock === 'true'} onChange={(e) => updateSetting('showCurrentStock', e.target.checked ? 'true' : 'false')} /> موجودی فعلی</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="checkbox" checked={settings.showMinStockThreshold === 'true'} onChange={(e) => updateSetting('showMinStockThreshold', e.target.checked ? 'true' : 'false')} /> نقطه سفارش</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><input type="checkbox" checked={settings.showExpiryDate === 'true'} onChange={(e) => updateSetting('showExpiryDate', e.target.checked ? 'true' : 'false')} /> تاریخ انقضا</label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* بخش 2 */}
      <div style={{ marginBottom: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        <button
          onClick={() => toggleSection('database')}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            background: '#f8fafc',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '16px',
            fontWeight: '600',
            color: '#1e293b'
          }}
        >
          <span style={{ fontSize: '14px', color: '#64748b' }}>{openSection === 'database' ? '▼' : '◀'}</span>
          <span>دیتابیس و پشتیبان‌گیری</span>
        </button>
        
        {openSection === 'database' && (
          <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>مشاهده</h3>
              <p>فایل موجود است</p>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>نسخه رایگان برای یک کاربر همزمان روی دیتابیس مشترک طراحی شده است.</p>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>کاربران متصل به همین دیتابیس</h3>
              <p>{dbInfo.connectedUsers} کاربر متصل</p>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>آخرین پشتیبان</h3>
              <p>{dbInfo.lastBackup}</p>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>پشتیبان‌گیری</h3>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={handleBackup} style={{ background: '#6366f1', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>گرفتن پشتیبان</button>
                <button onClick={handleRestore} style={{ background: '#10b981', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>بازیابی</button>
                <button onClick={handleClearDatabase} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>خالی کردن دیتابیس</button>
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>پرسش پشتیبان‌گیری هنگام خروج</h3>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="askBackupOnExit" value="true" checked={settings.askBackupOnExit === 'true'} onChange={() => updateSetting('askBackupOnExit', 'true')} /> 
                  فعال
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="askBackupOnExit" value="false" checked={settings.askBackupOnExit === 'false'} onChange={() => updateSetting('askBackupOnExit', 'false')} /> 
                  غیرفعال
                </label>
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>مسیر ذخیره پشتیبان هنگام خروج</h3>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input type="text" value={backupPath} readOnly placeholder="مسیری انتخاب نشده است" style={{ flex: 1, padding: '6px 10px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#f8fafc', fontSize: '13px' }} />
                <button onClick={() => alert('انتخاب مسیر')} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>انتخاب مسیر</button>
              </div>
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '10px' }}>در صورت تأیید پشتیبان‌گیری هنگام خروج، فایل پشتیبان در این مسیر ذخیره می‌شود.</p>
              <div style={{ marginTop: '12px', padding: '10px', background: '#fffbeb', borderRadius: '8px' }}>
                <p style={{ fontSize: '11px', color: '#92400e' }}><strong>نکته مهم:</strong> فایل پشتیبان شامل تمام اطلاعات برنامه می‌باشد.</p>
                <p style={{ fontSize: '11px', color: '#92400e', marginTop: '6px' }}><strong>ارتقاء به انبارا پرو:</strong> همین فایل پشتیبان را می‌توانید در انبارا پرو بازیابی کنید.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* بخش 3 */}
      <div style={{ marginBottom: '16px', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        <button
          onClick={() => toggleSection('about')}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            background: '#f8fafc',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '16px',
            fontWeight: '600',
            color: '#1e293b'
          }}
        >
          <span style={{ fontSize: '14px', color: '#64748b' }}>{openSection === 'about' ? '▼' : '◀'}</span>
          <span>درباره برنامه</span>
        </button>
        
        {openSection === 'about' && (
          <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>نام برنامه</h3>
              <p>انبار (نسخه رایگان)</p>
            </div>

            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>نسخه</h3>
              <p>1.6.0</p>
            </div>

            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>راهنمای استفاده</h3>
              <button style={{ background: 'white', border: '1px solid #e2e8f0', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>مشاهده راهنما</button>
            </div>

            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>پشتیبان، پیشنهاد و اعلام باگ</h3>
              <button style={{ background: 'white', border: '1px solid #e2e8f0', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>ارسال بازخورد</button>
            </div>

            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>ارتقا به انبارا پرو</h3>
              <button style={{ background: '#6366f1', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>خرید نسخه پرو</button>
            </div>

            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>مقایسه نسخه‌ها</h3>
              <button style={{ background: 'white', border: '1px solid #e2e8f0', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer' }}>مشاهده مقایسه</button>
            </div>

            <div>
              <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>مسیر دیتابیس</h3>
              <p style={{ fontSize: '11px', background: '#f1f5f9', padding: '6px 10px', borderRadius: '8px', fontFamily: 'monospace' }}>C:\Users\USER\AppData\Roaming\com.simplewarehouse.app\warehouse.db</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}