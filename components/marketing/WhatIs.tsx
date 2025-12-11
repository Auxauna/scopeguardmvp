"use client";

import { motion } from "framer-motion";

export function WhatIs() {
  return (
    <section className="py-24 border-b border-gray-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-black mb-8 tracking-tight">
            What is ScopeGuard?
          </h2>
          <div className="space-y-6 text-lg text-gray-800 leading-relaxed">
            <p className="font-semibold text-gray-900">
              Margin defense for independent elevator contractors.
            </p>
            <p>
              You know elevators. You know the code. What you don't have time for is cross-referencing Division 14 against the E-Sheets, the M-Sheets, and the latest addendum that showed up in your Dropbox two hours before bid close.
            </p>
            <p>
              ScopeGuard runs that comparison automatically. It flags the conflicts—the shunt trip breaker that's missing from the electrical drawings, the machine room HVAC that wasn't on the mechanical sheets, the cab weight that'll require a machine upgrade. The stuff that shows up at final inspection and costs you $15,000 to fix.
            </p>
            <p className="text-gray-700">
              Think of it as a second set of eyes on the documents, so you can focus on what you do best: building elevators and protecting your margin.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
