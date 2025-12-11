"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MarketingNav } from "./MarketingNav";

export function Navigation() {
  const pathname = usePathname();
  
  if (pathname === "/") {
    return <MarketingNav />;
  }

  return (
    <nav className="bg-white border-b border-gray-300 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-black hover:text-gray-700">
              ScopeGuard
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm font-semibold text-gray-900 hover:text-black"
            >
              Home
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-gray-900 hover:text-black"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
