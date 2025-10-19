import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

// Compact header menu: shows a white circular menu icon that reveals a dropdown for navigation
const HeaderNav = (): JSX.Element => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('click', onClick); };
  }, []);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-[#500000] border-b border-[#500000] p-2 flex justify-start items-center" style={{zIndex:50}}>
      <div ref={wrapperRef} className="relative ml-4">
        {/* Menu icon */}
        <button
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen(s => !s)}
          onMouseEnter={() => setOpen(true)}
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow"
          title="Menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="5" r="1.5" fill="#500000" />
            <circle cx="12" cy="12" r="1.5" fill="#500000" />
            <circle cx="12" cy="19" r="1.5" fill="#500000" />
          </svg>
        </button>

        {/* Dropdown: shows on open OR on hover (via mouseEnter above) */}
        <div
          role="menu"
          aria-hidden={!open}
          className={`absolute left-0 mt-2 w-40 bg-white border rounded shadow transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onMouseLeave={() => setOpen(false)}
        >
          <button onClick={() => go('/buyers')} className="w-full text-left px-4 py-3 hover:bg-gray-50">Buy</button>
          <button onClick={() => go('/seller')} className="w-full text-left px-4 py-3 hover:bg-gray-50">Sell</button>
          <button onClick={() => go('/conversations')} className="w-full text-left px-4 py-3 hover:bg-gray-50">Chat</button>
        </div>
      </div>
    </header>
  );
};

export default HeaderNav;
