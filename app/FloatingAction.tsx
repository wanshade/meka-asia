"use client";

import { ArrowUp, MessageCircle, X } from "lucide-react";
import { useEffect, useState } from "react";

const whatsappHref =
  "https://wa.me/6281931151888?text=Halo%20Meka%20Asia%2C%20saya%20ingin%20konsultasi%20properti.";

export default function FloatingAction() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
      const nextIsAtBottom = progress > 0.95;

      setIsAtBottom(nextIsAtBottom);

      if (nextIsAtBottom) {
        setIsOpen(false);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3">
      {isOpen && !isAtBottom ? (
        <div className="w-[calc(100vw-2.5rem)] max-w-[340px] overflow-hidden rounded-xl border border-[#dedfd8] bg-white shadow-[0_18px_60px_rgba(21,21,21,0.18)]">
          <div className="flex items-center justify-between bg-[#024ad8] p-4 text-white">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-white/12">
                <MessageCircle size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  Meka Asia Property
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/78">
                  <span className="size-1.5 rounded-full bg-[#25d366]" />
                  Online
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="grid size-8 place-items-center rounded-md text-white/78 transition hover:bg-white/10 hover:text-white"
              aria-label="Tutup WhatsApp"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-3 bg-[#f6f7f5] p-4">
            <p className="max-w-[88%] rounded-lg rounded-tl-sm border border-[#dedfd8] bg-white p-3 text-sm leading-6 text-[#151515]">
              Halo, selamat datang di Meka Asia Property.
            </p>
            <p className="max-w-[92%] rounded-lg rounded-tl-sm border border-[#dedfd8] bg-white p-3 text-sm leading-6 text-[#151515]">
              Ada yang bisa kami bantu terkait informasi unit hunian atau
              ketersediaan project?
            </p>
          </div>

          <div className="border-t border-[#dedfd8] bg-white p-4">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#25d366] px-4 text-sm font-semibold text-white transition hover:bg-[#1fbd5b]"
            >
              <MessageCircle size={18} />
              Lanjutkan ke WhatsApp
            </a>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col items-end gap-3">
        {isAtBottom ? (
          <button
            type="button"
            onClick={scrollToTop}
            className="grid size-14 place-items-center rounded-full border border-[#dedfd8] bg-white text-[#151515] shadow-[0_10px_30px_rgba(21,21,21,0.14)] transition hover:bg-[#f6f7f5]"
            aria-label="Kembali ke atas"
          >
            <ArrowUp size={24} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            className="grid size-14 place-items-center rounded-full bg-[#151515] text-white shadow-[0_14px_40px_rgba(21,21,21,0.22)] transition hover:bg-[#024ad8]"
            aria-label={isOpen ? "Tutup WhatsApp" : "Buka WhatsApp"}
          >
            {isOpen ? <X size={26} /> : <MessageCircle size={26} />}
          </button>
        )}
      </div>
    </div>
  );
}
