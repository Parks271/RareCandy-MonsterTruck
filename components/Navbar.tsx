"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

// Lucide doesn't have "Garage" — use a custom SVG
function GarageIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

const NAV_ITEMS = [
  { href: "/", label: "Scan", Icon: Camera },
  { href: "/garage", label: "Garage", Icon: GarageIcon },
  { href: "/wishlist", label: "Wishlist", Icon: Heart },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <>
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0f0f0f]/95 backdrop-blur border-b border-[#1e1e1e]">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-[#FF5500] font-black text-xl tracking-tight">HAUL</span>
            <span className="text-white font-black text-xl tracking-tight">PASS</span>
          </Link>
          <div className="text-[10px] text-gray-600 font-mono uppercase tracking-widest">
            1:64 Collector
          </div>
        </div>
      </header>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0f0f0f]/95 backdrop-blur border-t border-[#1e1e1e]">
        <div className="max-w-lg mx-auto flex">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center py-2.5 gap-1 transition-colors",
                  active ? "text-[#FF5500]" : "text-gray-600 hover:text-gray-400"
                )}
              >
                <Icon size={20} />
                <span className="text-[10px] font-semibold tracking-wide uppercase">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
