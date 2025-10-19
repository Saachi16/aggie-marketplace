// Footer navigation shown at the bottom of most pages
import { useNavigate } from 'react-router-dom';

const FooterNav = (): JSX.Element => {
  const navigate = useNavigate();
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t p-2 flex justify-around items-center" style={{zIndex:50}}>
      <button onClick={() => navigate('/buyers')} className="flex flex-col items-center text-sm text-[#500000]">
        <span className="font-bold">Buy</span>
      </button>
      <button onClick={() => navigate('/seller')} className="flex flex-col items-center text-sm text-[#500000]">
        <span className="font-bold">Sell</span>
      </button>
      <button onClick={() => navigate('/conversations')} className="flex flex-col items-center text-sm text-[#500000]">
        <span className="font-bold">Chat</span>
      </button>
    </nav>
  );
};

export default FooterNav;
