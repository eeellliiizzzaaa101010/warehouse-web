import { useState, useRef, useEffect } from 'react';

// توابع تبدیل تاریخ شمسی
const toJalali = (date) => {
  const d = new Date(date);
  const format = new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  const parts = format.formatToParts(d);
  const year = parts.find(p => p.type === 'year').value;
  const month = parts.find(p => p.type === 'month').value;
  const day = parts.find(p => p.type === 'day').value;
  return { year: parseInt(year), month: parseInt(month), day: parseInt(day) };
};

const toGregorian = (year, month, day) => {
  return new Date(year, month - 1, day);
};

const getPersianMonths = () => [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

// اعتبارسنجی تاریخ شمسی
const isValidPersianDate = (year, month, day) => {
  if (year < 1300 || year > 1500) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  
  if (month <= 6 && day > 31) return false;
  if (month >= 7 && month <= 11 && day > 30) return false;
  if (month === 12) {
    const isLeap = (year % 33 === 1 || year % 33 === 5 || year % 33 === 9 || 
                    year % 33 === 13 || year % 33 === 17 || year % 33 === 22 || 
                    year % 33 === 26 || year % 33 === 30);
    if (day > (isLeap ? 30 : 29)) return false;
  }
  return true;
};

// فرمت کردن تاریخ هنگام تایپ (با اسلش)
const formatDateInput = (value) => {
  const numbers = value.replace(/[^0-9]/g, '');
  if (numbers.length === 0) return '';
  if (numbers.length <= 4) return numbers;
  if (numbers.length <= 6) return `${numbers.slice(0, 4)}/${numbers.slice(4)}`;
  return `${numbers.slice(0, 4)}/${numbers.slice(4, 6)}/${numbers.slice(6, 8)}`;
};

export default function PersianDatePicker({ value, onChange, placeholder }) {
  const [showCalendar, setShowCalendar] = useState(false);
  const today = toJalali(new Date());
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [currentYear, setCurrentYear] = useState(today.year);
  const [currentMonth, setCurrentMonth] = useState(today.month);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState(false);
  const calendarRef = useRef(null);

  // مقداردهی اولیه - اگر value خالی باشد، هیچ تاریخی پر نمی‌شود
  useEffect(() => {
    // اگر value وجود داشت و معتبر بود
    if (value && typeof value === 'string' && value.includes('/')) {
      const parts = value.split('/');
      if (parts.length === 3) {
        const y = parseInt(parts[0]);
        const m = parseInt(parts[1]);
        const d = parseInt(parts[2]);
        if (isValidPersianDate(y, m, d)) {
          setSelectedYear(y);
          setSelectedMonth(m);
          setSelectedDay(d);
          setCurrentYear(y);
          setCurrentMonth(m);
          setInputValue(value);
          return;
        }
      }
    }
    
    // اگر value خالی بود یا null یا undefined بود، هیچ مقداری تنظیم نکن
    setInputValue('');
    setSelectedYear(null);
    setSelectedMonth(null);
    setSelectedDay(null);
    setCurrentYear(today.year);
    setCurrentMonth(today.month);
  }, [value]);

  useEffect(() => {
    if (value && value !== inputValue) {
      setInputValue(value);
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setShowCalendar(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (year, month) => {
    if (month <= 6) return 31;
    if (month <= 11) return 30;
    const isLeap = (year % 33 === 1 || year % 33 === 5 || year % 33 === 9 || 
                    year % 33 === 13 || year % 33 === 17 || year % 33 === 22 || 
                    year % 33 === 26 || year % 33 === 30);
    return isLeap ? 30 : 29;
  };

  const getFirstDayOfMonth = (year, month) => {
    const gregorianDate = toGregorian(year, month, 1);
    const day = gregorianDate.getDay();
    return (day + 1) % 7;
  };

  const handleDateSelect = (year, month, day) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setSelectedDay(day);
    const formatted = `${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`;
    setInputValue(formatted);
    setInputError(false);
    onChange(formatted);
    setShowCalendar(false);
  };

  const handleInputChange = (e) => {
    let rawValue = e.target.value;
    const formatted = formatDateInput(rawValue);
    setInputValue(formatted);
    
    if (formatted.length === 10) {
      const parts = formatted.split('/');
      const y = parseInt(parts[0]);
      const m = parseInt(parts[1]);
      const d = parseInt(parts[2]);
      
      if (isValidPersianDate(y, m, d)) {
        setInputError(false);
        setSelectedYear(y);
        setSelectedMonth(m);
        setSelectedDay(d);
        setCurrentYear(y);
        setCurrentMonth(m);
        const standardFormatted = `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`;
        onChange(standardFormatted);
      } else {
        setInputError(true);
      }
    } else if (formatted.length > 0 && formatted.length < 10) {
      setInputError(false);
    } else if (formatted.length === 0) {
      onChange('');
    }
  };

  const changeMonth = (offset) => {
    let newMonth = currentMonth + offset;
    let newYear = currentYear;
    if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    } else if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    }
    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
  };

  const changeYear = (offset) => {
    setCurrentYear(prev => prev + offset);
  };

  const goToToday = () => {
    const todayDate = toJalali(new Date());
    setCurrentYear(todayDate.year);
    setCurrentMonth(todayDate.month);
    handleDateSelect(todayDate.year, todayDate.month, todayDate.day);
  };

  const clearDate = () => {
    setInputValue('');
    setSelectedYear(null);
    setSelectedMonth(null);
    setSelectedDay(null);
    setInputError(false);
    onChange('');
    setShowCalendar(false);
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const startDay = getFirstDayOfMonth(currentYear, currentMonth);
    const days = [];

    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const isSelected = selectedYear === currentYear && selectedMonth === currentMonth && selectedDay === i;
      const isToday = today.year === currentYear && today.month === currentMonth && today.day === i;
      days.push(
        <div
          key={i}
          className={`calendar-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
          onClick={() => handleDateSelect(currentYear, currentMonth, i)}
        >
          {i}
        </div>
      );
    }

    return days;
  };

  const persianMonths = getPersianMonths();

  return (
    <div className="persian-datepicker" ref={calendarRef}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder || ''}
          onFocus={() => setShowCalendar(true)}
          className={`date-input ${inputError ? 'date-input-error' : ''}`}
          dir="ltr"
          maxLength={10}
          style={{ flex: 1 }}
        />
        {inputValue && (
          <button
            type="button"
            onClick={clearDate}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '16px',
              color: '#ef4444',
              padding: '4px 8px'
            }}
            title="پاک کردن تاریخ"
          >
            ✕
          </button>
        )}
      </div>
      {inputError && (
        <div className="date-input-error-msg">تاریخ نامعتبر است (مثال: 1403/03/14)</div>
      )}
      {showCalendar && (
        <div className="calendar-popup">
          <div className="calendar-header">
            <button type="button" onClick={() => changeYear(-1)}>◀◀</button>
            <button type="button" onClick={() => changeMonth(-1)}>◀</button>
            <span className="calendar-month-year">{persianMonths[currentMonth - 1]} {currentYear}</span>
            <button type="button" onClick={() => changeMonth(1)}>▶</button>
            <button type="button" onClick={() => changeYear(1)}>▶▶</button>
          </div>
          <div className="calendar-weekdays">
            <div>ش</div><div>ی</div><div>د</div><div>س</div><div>چ</div><div>پ</div><div>ج</div>
          </div>
          <div className="calendar-days">
            {renderCalendar()}
          </div>
          <div className="calendar-footer" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <button type="button" onClick={goToToday}>امروز</button>
            <button type="button" onClick={clearDate} style={{ color: '#ef4444' }}>پاک کردن</button>
          </div>
        </div>
      )}
    </div>
  );
}