"use client";

import { motion } from "framer-motion";
import { Upload, FileSearch, CheckCircle2 } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Upload your Bid Set",
    description: "Drop in your PDF. We extract Division 14 specs, E-Sheets, M-Sheets, and structural drawings. Same documents you're already working with.",
  },
  {
    icon: FileSearch,
    title: "We find the conflicts",
    description: "Our engine compares what the specs say against what the drawings show. It flags the discrepancies—the missing shunt trip, the wrong breaker size, the cab weight that'll require a machine upgrade.",
  },
  {
    icon: CheckCircle2,
    title: "You review and decide",
    description: "Get a report with page references and severity ratings. Use it to write exclusions in your proposal, or add the items to your bid. Either way, you're protecting your margin.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 border-b border-gray-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-black mb-12 tracking-tight">
            How It Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="border-2 border-gray-300 rounded-sm bg-white p-6 hover:border-gray-400 transition-colors"
              >
                <div className="mb-4">
                  <step.icon className="h-7 w-7 text-black" />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
