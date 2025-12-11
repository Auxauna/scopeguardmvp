"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="py-24 border-b border-gray-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-black mb-8 leading-tight tracking-tight">
            Stop bleeding margin on scope gaps you didn't see coming
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-xl md:text-2xl text-gray-700 mb-12 leading-relaxed max-w-3xl mx-auto"
          >
            ScopeGuard finds the discrepancies between your Bid Set and the specs before they become change orders you'll never get paid for.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="#demo">
              <Button
                size="lg"
                className="text-lg px-8 py-6 border-2 border-black bg-black text-white hover:bg-gray-900 font-semibold rounded-sm"
              >
                Try the demo
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 border-2 border-black bg-white text-black hover:bg-gray-50 font-semibold rounded-sm"
              >
                See how it works
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
