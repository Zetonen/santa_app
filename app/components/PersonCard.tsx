"use client";
import Image from "next/image";
import { useState } from "react";

interface PersonCardProps {
  name: string;
  userImg: string;
  // null = одностороння картка (виглядає і працює як раніше)
  userImgBack: string | null;
  alt?: string;
}

const SIZES = "(min-width: 1024px) 400px, 180px";

export default function PersonCard({
  name,
  userImg,
  userImgBack,
  alt = "santa recipient",
}: PersonCardProps) {
  const [flipped, setFlipped] = useState(false);
  // друге фото не завантажилось → поводимось як одностороння картка
  const [backFailed, setBackFailed] = useState(false);
  // пропорція картки = пропорція лицьового фото (до завантаження — квадрат)
  const [ratio, setRatio] = useState<string | null>(null);

  if (userImgBack === null || backFailed) {
    return (
      <div className="flex justify-center">
        <Image
          loading="eager"
          alt={alt}
          src={userImg}
          width={400}
          height={400}
          className="w-full h-auto max-w-[180px] lg:max-w-[400px] mb-[10px] md:mb-[30px] shadow-xl shadow-gray-700/50 border-[5px] border-solid border-[#C53A3A] transition duration-500 ease-in-out hover:scale-110 hover:rotate-[360deg]"
        />
      </div>
    );
  }

  const toggle = () => setFlipped((f) => !f);

  return (
    <div className="flex flex-col items-center mb-[10px] md:mb-[30px]">
      <div
        className={`flip-card w-full max-w-[180px] lg:max-w-[400px]${flipped ? " is-flipped" : ""}`}
        onClick={toggle}
      >
        <div
          className="flip-card__inner"
          style={ratio ? { aspectRatio: ratio } : undefined}
        >
          <div
            className="flip-card__face flip-card__face--front"
            aria-hidden={flipped}
          >
            <Image
              loading="eager"
              alt={`${name}, основне фото`}
              src={userImg}
              fill
              sizes={SIZES}
              className="object-cover"
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                if (w && h) setRatio(`${w} / ${h}`);
              }}
            />
            <FlipBadge />
          </div>
          <div
            className="flip-card__face flip-card__face--back"
            aria-hidden={!flipped}
          >
            {/* eager: фото вантажиться одразу, щоб зворот не був порожнім під час перевороту */}
            <Image
              loading="eager"
              alt={`${name}, друге фото`}
              src={userImgBack}
              fill
              sizes={SIZES}
              className="object-cover"
              onError={() => setBackFailed(true)}
            />
            <FlipBadge />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-pressed={flipped}
        aria-label={flipped ? "Показати основне фото" : "Показати друге фото"}
        className="mt-3 px-4 py-1.5 bg-[#C53A3A] text-white text-sm font-bold rounded-full shadow-md border-2 border-[#ffd700] hover:scale-105 transition-transform cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#32CD32]"
      >
        <span aria-hidden="true">🔄 </span>
        {flipped ? "Основне фото" : "Друге фото"}
      </button>
    </div>
  );
}

function FlipBadge() {
  return (
    <span className="flip-card__badge" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
        <path d="M21 3v6h-6" />
      </svg>
    </span>
  );
}
