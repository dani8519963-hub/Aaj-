import { useEffect, useRef, useState } from 'react';

export function Tabs({ items, activeId, onChange, ariaLabel = 'Categories' }) {
  const trackRef = useRef(null);
  const btnRefs = useRef(new Map());
  const [indicator, setIndicator] = useState({ x: 0, width: 0, ready: false });

  useEffect(() => {
    const updateIndicator = () => {
      const btn = btnRefs.current.get(activeId);
      const track = trackRef.current;
      if (!btn || !track) return;
      setIndicator({
        x: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeId, items]);

  return (
    <div className="tabs-scroll">
      <div className="tabs-track" ref={trackRef} role="tablist" aria-label={ariaLabel}>
        {items.map((item) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) btnRefs.current.set(item.id, el);
                else btnRefs.current.delete(item.id);
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              className="tab-btn"
              onClick={() => onChange(item.id)}
            >
              {item.label}
            </button>
          );
        })}
        {indicator.ready && (
          <span
            className="tabs-indicator"
            aria-hidden="true"
            style={{
              width: 1,
              transform: `translateX(${indicator.x}px) scaleX(${indicator.width})`,
              transformOrigin: 'left center',
            }}
          />
        )}
      </div>
    </div>
  );
}
