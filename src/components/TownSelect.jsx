import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function TownSelect({
  id,
  label,
  value,
  stops,
  onChange,
  accent = 'origin',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedStop = useMemo(
    () => stops.find((s) => s.stop_id === value) || null,
    [stops, value]
  );

  const filteredStops = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stops;
    return stops.filter(
      (s) =>
        s.stop_name.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q)
    );
  }, [stops, query]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = () => {
    setOpen(true);
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelect = (stopId) => {
    onChange(stopId);
    setOpen(false);
    setQuery('');
  };

  return (
    <div className="input-group town-select" ref={containerRef}>
      <label htmlFor={id}>{label}</label>
      <button
        id={id}
        type="button"
        className={`town-select-trigger ${open ? 'open' : ''}`}
        onClick={() => (open ? setOpen(false) : handleOpen())}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="town-trigger-left">
          <span className={`town-dot ${accent}`} aria-hidden="true" />
          <span className="town-trigger-name">
            {selectedStop ? selectedStop.stop_name : 'Select town...'}
          </span>
          {selectedStop && (
            <span className="town-trigger-district">{selectedStop.district}</span>
          )}
        </span>
        <svg
          className={`town-chevron ${open ? 'rotated' : ''}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="town-dropdown" role="listbox" aria-label={label}>
          <div className="town-search-wrap">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              className="town-search-input"
              placeholder="Search town or district..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="town-options">
            {filteredStops.length === 0 ? (
              <div className="town-empty">No matching towns</div>
            ) : (
              filteredStops.map((s) => (
                <button
                  key={s.stop_id}
                  type="button"
                  role="option"
                  aria-selected={s.stop_id === value}
                  className={`town-option ${s.stop_id === value ? 'selected' : ''}`}
                  onClick={() => handleSelect(s.stop_id)}
                >
                  <span className="town-option-name">{s.stop_name}</span>
                  <span className="town-option-district">{s.district}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
