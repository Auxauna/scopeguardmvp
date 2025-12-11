"use client";

import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";

export function Problem() {
  return (
    <section className="py-24 bg-gray-900 text-white border-b border-gray-700">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <AlertTriangle className="h-7 w-7 text-white" />
            <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
              The Problem
            </h2>
          </div>
          
          <div className="space-y-6 text-lg leading-relaxed text-gray-200">
            <p className="font-semibold text-xl text-white">
              You're bidding three jobs a week while managing five active projects. You have 48 hours to price a modernization. You can't read every line of every spec.
            </p>
            <p>
              So you spot-check. You rely on pattern recognition. And that's where you get burned.
            </p>
            <p>
              The architect copy-pasted specs from a 2018 hospital job. The electrical engineer used a generic block that assumes hydraulic when you're installing traction. The addendum that changed the cab finish from laminate to granite? It was buried in page 47 of a 50-page PDF you didn't see until after you won the job.
            </p>
            <div className="border-2 border-gray-700 bg-gray-800 rounded-sm p-6 mt-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-4xl font-bold font-mono mb-2 text-white">89%</div>
                  <div className="text-sm text-gray-300 uppercase tracking-wide">of scope changes go unnoticed</div>
                </div>
                <div>
                  <div className="text-4xl font-bold font-mono mb-2 text-white">$47K</div>
                  <div className="text-sm text-gray-300 uppercase tracking-wide">avg. revenue lost per project</div>
                </div>
                <div>
                  <div className="text-4xl font-bold font-mono mb-2 text-white">3 days</div>
                  <div className="text-sm text-gray-300 uppercase tracking-wide">to bid a complex modernization</div>
                </div>
              </div>
            </div>
            <p className="text-white font-semibold mt-6">
              When these gaps show up at final inspection, you're not just fixing the problem. You're paying re-inspection fees, liquidated damages, and eating the cost of work you should've been paid for.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
