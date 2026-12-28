import Link from 'next/link';
import { Home, Search, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#111827] flex flex-col">
      {/* Top Minimal Brand Bar */}
      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F4C5C]"
          >
            KlinRug
          </Link>
          <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280] bg-[#F7F9FA] border border-[#E5E7EB] px-3 py-1 rounded-full">
            Error 404
          </span>
        </div>
      </header>

      {/* Main Seamless Centered Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center">
          {/* Custom KlinRug Vector Character & Rolled Carpet Illustration */}
          <div className="mx-auto w-60 h-52 flex items-center justify-center">
            <svg
              viewBox="0 0 260 210"
              fill="none"
              xmlns="http://w3.org"
              className="w-full h-full"
              aria-hidden="true"
            >
              {/* Soft Ground Shadow & Subtle Teal Backdrop Circle */}
              <ellipse cx="130" cy="178" rx="88" ry="11" fill="#E5E7EB" />
              <circle cx="130" cy="102" r="78" fill="#0F4C5C" fillOpacity="0.06" />

              {/* Floating Mint Soap Bubbles */}
              <circle cx="54" cy="64" r="10" stroke="#10B981" strokeWidth="2.5" fill="#10B981" fillOpacity="0.1" />
              <circle cx="68" cy="44" r="5" stroke="#10B981" strokeWidth="2" />
              <circle cx="206" cy="58" r="12" stroke="#10B981" strokeWidth="2.5" fill="#10B981" fillOpacity="0.1" />
              <circle cx="192" cy="36" r="4.5" fill="#E09F3E" />

              {/* Sparkle Crosses */}
              <path d="M44 102V112M39 107H49" stroke="#E09F3E" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M214 96V106M209 101H219" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />

              {/* Character Legs & Boots */}
              <rect x="108" y="136" width="14" height="36" rx="7" fill="#111827" />
              <rect x="134" y="136" width="14" height="36" rx="7" fill="#111827" />
              <path d="M102 170C102 166.686 104.686 164 108 164H122V175H102V170Z" fill="#0F4C5C" />
              <path d="M134 164H148C151.314 164 154 166.686 154 170V175H134V164Z" fill="#0F4C5C" />

              {/* KlinRug Teal Technician Torso */}
              <rect x="98" y="84" width="60" height="58" rx="18" fill="#0F4C5C" />
              {/* Mint Apron / Bib Accent */}
              <path
                d="M110 96H146V134C146 137.314 143.314 140 140 140H116C112.686 140 110 137.314 110 134V96Z"
                fill="#10B981"
                fillOpacity="0.22"
              />
              {/* Amber Name Tag Badge */}
              <rect x="133" y="96" width="14" height="7" rx="3.5" fill="#E09F3E" />

              {/* Left Arm Scratching Head in Confusion */}
              <path
                d="M100 94C82 94 78 72 98 62"
                stroke="#0F4C5C"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle cx="99" cy="61" r="6.5" fill="#D99B72" />

              {/* Right Arm Holding Rolled Carpet */}
              <path
                d="M156 96C168 102 172 114 164 124"
                stroke="#0F4C5C"
                strokeWidth="12"
                strokeLinecap="round"
              />

              {/* Rolled-Up Carpet Under Arm */}
              <g transform="rotate(-14 172 122)">
                <rect x="142" y="109" width="64" height="24" rx="12" fill="#E09F3E" />
                <rect x="154" y="109" width="8" height="24" fill="#0F4C5C" fillOpacity="0.25" />
                <rect x="184" y="109" width="8" height="24" fill="#0F4C5C" fillOpacity="0.25" />
                <circle cx="201" cy="121" r="9" fill="#B4781E" />
                <path
                  d="M201 116C203.761 116 206 118.239 206 121C206 123.761 203.761 126 201 126C198.791 126 197 124.209 197 122C197 120.343 198.343 119 200 119"
                  stroke="#F7F9FA"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>

              {/* Character Neck & Head */}
              <rect x="122" y="72" width="12" height="14" rx="5" fill="#D99B72" />
              <circle cx="128" cy="56" r="20" fill="#D99B72" />

              {/* KlinRug Teal Cap with Amber Visor */}
              <path
                d="M108 52C108 40.9543 116.954 32 128 32C139.046 32 148 40.9543 148 52H108Z"
                fill="#0F4C5C"
              />
              <path d="M126 50H156C156 53.5 152 55 146 55H126V50Z" fill="#E09F3E" />

              {/* Expressive Eyes & Puzzled Mouth */}
              <circle cx="123" cy="58" r="2.2" fill="#111827" />
              <circle cx="135" cy="58" r="2.2" fill="#111827" />
              <path d="M120 53L126 54.5" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M132 54.5L138 52.5" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" />
              <path
                d="M125 66C127 64.5 131 64.5 133 66"
                stroke="#111827"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Floating Amber Question Mark */}
              <text
                x="154"
                y="42"
                fill="#E09F3E"
                fontSize="22"
                fontWeight="800"
                fontFamily="sans-serif"
              >
                ?
              </text>
            </svg>
          </div>

          {/* 404 Badge & Copy */}
          <span className="inline-block mt-2 bg-[#E09F3E]/15 text-[#B4781E] text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
            404 &bull; PAGE ROLLED AWAY
          </span>

          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111827] mt-3">
            Looks Like This Rug Isn&apos;t Here
          </h1>

          <p className="text-xs sm:text-sm text-[#6B7280] mt-2.5 leading-relaxed max-w-sm mx-auto">
            The page or tracking link you followed may have moved or doesn&apos;t exist. Let&apos;s get you back to fresh, clean carpets.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white font-heading text-xs sm:text-sm font-bold py-3.5 px-5 transition-colors shadow-xs"
            >
              <Home className="w-4 h-4" />
              <span>Book Free Pickup</span>
            </Link>

            <Link
              href="/track/KR-1042"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#111827] font-heading text-xs sm:text-sm font-bold py-3.5 px-5 transition-colors shadow-xs"
            >
              <Search className="w-4 h-4 text-[#10B981]" />
              <span>Track an Order</span>
            </Link>
          </div>

          <div className="mt-6">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F4C5C] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Staff &amp; Dispatch Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
