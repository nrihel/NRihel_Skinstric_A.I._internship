"use client"

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";

interface NavbarProps {
  className?: string;
}

const ROUTE_LABELS: Record<string, string> = {
  "/": "intro",
  "/testing": "intro",
  "/result": "analysis",
  "/select": "analysis",
  "/summary": "summary",
  "/formula": "formula",
  "/products": "products",
  "/checkout": "checkout",
};

export default function Navbar({ className = "" }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [openExitModal, setOpenExitModal] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const exitTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentPageLabel =
    ROUTE_LABELS[pathname] ??
    (pathname.replace(/^\//, "").split("/")[0] || "intro");
  
  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const handleStartLeave = () => {
    setIsLeaving(true);
    exitTimerRef.current = setTimeout(() => {
      setOpenExitModal(false);
      setIsLeaving(false);
      router.push("/");
    }, 2000);
  };

  const handleCancelLeave = () => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setIsLeaving(false);
    setOpenExitModal(false);
  };
  return (
    <>
      <nav
        className={`relative z-60 flex justify-between items-center p-4 ${className}`}
      >
        <div className="w-full p-2">
          <div className="flex justify-between items-center mx-auto">
            <div>
              <button
                onClick={() => setOpenExitModal(true)}
                className="text-[14px] font-bold uppercase cursor-pointer"
              >
                skinstric
              </button>
              <span className="text-[14px] text-gray-400 px-2 uppercase inline-block">
                [ {currentPageLabel} ]
              </span>
            </div>
            <div>
              <button className="group flex bg-[#1a1b1c] hover:bg-[#fcfcfc] p-1 cursor-pointer transition-colors duration-500">
                <span className="relative inline-flex overflow-hidden px-1">
                  <span className="text-[14px] text-[#fcfcfc] group-hover:text-[#1a1b1c] font-bold uppercase transition-all duration-500 ease-out group-hover:-translate-y-full">
                    enter code
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 px-1 text-[14px] text-[#fcfcfc] group-hover:text-[#1a1b1c] font-bold uppercase translate-y-full transition-all duration-500 ease-out group-hover:translate-y-0"
                  >
                    enter code
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/*Exit modal */}
      {openExitModal && (
        <div
          onClick={handleCancelLeave}
          className="fixed top-16 left-4 z-1100 bg-[#1a1b1c] backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-100 max-w-sm bg-[#1a1b1c] text-[#fcfcfc] p-4 shadow-xl"
          >
            {!isLeaving ? (
              <>
                <h2 className="text-md font-bold uppercase tracking-wider mb-2">
                  you are about to leave analysis.
                </h2>
                <p className="text-md font-semibold text-[#fcfcfc] uppercase tracking-wide mb-6">
                  are you sure?
                </p>

                <div className="border-b border-[#fcfcfc]"></div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleStartLeave}
                    className="px-4 py-2 text-[#fcfcfc]/55 hover:text-[#fcfcfc] hover:scale-125 text-[14px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    leave
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenExitModal(false)}
                    className="px-4 py-2 text-[#fcfcfc] hover:scale-125 text-md font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    stay
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-md font-bold uppercase tracking-wider mb-2">
                  sad to see you go
                </h2>
                <p className="text-sm font-semibold text-[#fcfcfc]/70 uppercase tracking-wide mb-6">
                  redirecting to home...
                </p>

                <div className="border-b border-[#fcfcfc] mb-3" />

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={handleCancelLeave}
                    className="px-4 py-2 text-[#fcfcfc] hover:scale-125 text-[14px] font-semibold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    change my mind
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
