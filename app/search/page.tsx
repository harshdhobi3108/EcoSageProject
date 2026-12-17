
import { Suspense } from "react";
import { Search } from "lucide-react";

import SearchClient from "./SearchClient";

function SearchLoading() {
  return (
    <div className="min-h-[65vh] bg-[#FAF9F6] px-5 py-24">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center text-center">
        <div className="mb-7 flex h-12 w-12 items-center justify-center border border-[#E6E8DF] bg-white text-[#304B38]">
          <Search size={19} strokeWidth={1.5} />
        </div>

        <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#899384]">
          EcoSage / Discovery
        </p>

        <h2 className="mt-4 font-serif text-2xl tracking-[-0.025em] text-[#293C2F] sm:text-3xl">
          Finding something meaningful.
        </h2>

        <p className="mt-3 max-w-sm text-xs leading-6 text-[#858B80] sm:text-sm">
          Just a moment while we prepare your search results.
        </p>

        <div className="mt-9 h-px w-36 overflow-hidden bg-[#E5E8DF]">
          <div className="h-full w-1/2 animate-[loading_1.4s_ease-in-out_infinite] bg-[#526D54]" />
        </div>
      </div>

      <style>{`
        @keyframes loading {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }
      `}</style>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchClient />
    </Suspense>
  );
}
