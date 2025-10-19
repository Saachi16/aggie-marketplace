// Iphone landing page
import { useNavigate } from "react-router-dom";
import olSarge from '../../assets/ol-sarge.png';

export const Iphone = (): JSX.Element => {
  const navigate = useNavigate();

  return (
    <main
      className="bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center justify-center gap-20 px-4"
      data-model-id="3315:14"
    >
      <div className="translate-y-[-1rem] animate-fade-in [--animation-delay:0ms]">
        <img src={olSarge} alt="Aggie Marketplace" className="w-[170px] h-auto bg-white rounded p-2 mx-auto" />
      </div>

      <h1 className="w-[290px] [font-family:'Work_Sans',Helvetica] font-bold text-white text-5xl text-center tracking-[-0.82px] leading-[normal] translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
        Aggie
        <br />
        Marketplace
      </h1>

      <div className="flex flex-col gap-4 w-[290px] translate-y-[1rem] animate-fade-up opacity-0 [--animation-delay:400ms]">
        <button
          onClick={() => navigate("/sign-in")}
          className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors"
        >
          Sign in
        </button>
        <button
          onClick={() => navigate("/create-account")}
          className="w-full h-14 bg-white rounded-full [font-family:'Work_Sans',Helvetica] font-bold text-[#500000] text-lg hover:bg-gray-100 transition-colors"
        >
          Create an Account
        </button>
      </div>
    </main>
  );
};
