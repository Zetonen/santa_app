"use client";
import Image from "next/image";
import BackgroundEffects from "../components/BackgroundEffects";
import api from "../api";
import QuoteBlock from "../components/QuoteBlock";
import { useAuthStore } from "../store/useAuthStore";

export default function RecipientPage() {
  const recipient = useAuthStore((state) => state.user?.recipient);
  const setRefreshAuth = useAuthStore((state) => state.setRefreshAuth);
  // AuthGuard побачить, що токена нема, і сам перекине на /login
  const clearAuth = useAuthStore((state) => state.clearAuth);

  // підписане посилання на голосове живе 12 год — беремо свіже з /auth/refresh
  const refreshVoiceUrl = async () => {
    const token = useAuthStore.getState().token;
    if (!token) return null;
    const data = await api.refresh(token);
    setRefreshAuth(data);
    return data.recipient?.voiceUrl ?? null;
  };

  return (
    <>
      <BackgroundEffects />
      <button
        type="button"
        onClick={clearAuth}
        className="fixed top-12 right-4 z-50 px-4 py-2 bg-[#C53A3A] text-white font-bold rounded-full shadow-lg border-2 border-[#ffd700] hover:scale-110 transition-transform cursor-pointer"
        title="Вийти з акаунта"
      >
        🚪 Вийти
      </button>
      <div className="absolute w-[100%] max-w-[800px] flex justify-center items-center p-5">
        <div className="w-[100%] max-h-[80vh] overflow-scroll shadow-xl shadow-gray-700/50 shadow-inner border-4 border-solid border-yellow-500 bg-[#fffffff2] p-10 rounded-2xl text-center">
          <h1 className="text-[#C53A3A] text-[1.3em] md:text-[2em] drop-shadow-[2px_2px_0_#32CD32] mb-[10px] md:mb-[30px] font-extrabold text-center">
            🎉 Твій Таємний Одержувач 🎉
          </h1>

          {recipient ? (
            <>
              <div className="flex justify-center">
                <Image
                  loading="eager"
                  alt="santa recipient"
                  src={recipient?.userImg}
                  width={400}
                  height={400}
                  className="w-full h-auto max-w-[180px] lg:max-w-[400px] mb-[10px] md:mb-[30px] shadow-xl shadow-gray-700/50 border-[5px] border-solid border-[#C53A3A] transition duration-500 ease-in-out hover:scale-110 hover:rotate-[360deg]"
                />
              </div>
              <h2 className="text-[#C53A3A] text-[1.3em] md:text-[2em] mb-[10px]">
                {recipient?.name}
              </h2>
              <QuoteBlock
                quote={recipient.quote}
                voiceUrl={recipient.voiceUrl}
                onVoiceExpired={refreshVoiceUrl}
              />
            </>
          ) : (
            <p className="text-[1.5em] font-bold">{"Поки не обраний >_<"}</p>
          )}
        </div>
      </div>
      {/* Картка отримувача */}
    </>
  );
}
