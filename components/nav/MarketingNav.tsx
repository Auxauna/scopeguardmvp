"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function MarketingNav() {
  return (
    <nav className="bg-white border-b border-gray-300 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center"
          >
            <Link href="/" className="text-xl font-bold text-black hover:text-gray-700">
              ScopeGuard
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <Link href="#demo">
              <Button variant="ghost" size="sm" className="hover:bg-gray-100 font-semibold rounded-sm">
                See Demo
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm" className="border-2 border-black bg-black text-white hover:bg-gray-900 font-semibold rounded-sm">
                Get Early Access
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </nav>
  );
}
