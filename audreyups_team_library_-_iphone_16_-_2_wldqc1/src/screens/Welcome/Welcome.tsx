import { useNavigate } from 'react-router-dom';

export const Welcome = (): JSX.Element => {
  const navigate = useNavigate();

  return (
    <main className="bg-[#500000] w-full min-w-[393px] min-h-[852px] flex flex-col items-center px-8 py-12">
      <div className="w-full max-w-[340px] text-center">
        <h1 className="text-white font-bold text-4xl mb-6">Howdy! You're in!</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-6 px-6 py-3 bg-white rounded-full border border-white text-[#500000] font-bold"
        >
          Back to Dashboard
        </button>
      </div>
    </main>
  );
};

export default Welcome;
