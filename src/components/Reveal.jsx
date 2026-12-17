import React, { useEffect, useRef, useState } from 'react';

// Muestra su contenido con un deslizamiento suave la primera vez que entra en pantalla.
export const Reveal = ({ children, width = '100%', delay = 0.25 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '0px 0px -10% 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', width }}>
      <div
        className="reveal"
        data-visible={visible}
        style={{ transitionDelay: visible ? `${delay}s` : '0s' }}
      >
        {children}
      </div>
    </div>
  );
};
