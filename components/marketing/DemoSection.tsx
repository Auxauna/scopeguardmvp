"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BidSetUpload } from "@/components/upload/BidSetUpload";
import { TrustBadges } from "./TrustBadges";
import { DemoResults } from "./DemoResults";

interface Finding {
  finding_type: "VERIFIED_CLAIM" | "SILENT_CREEP";
  spec_requirement: string;
  actual_value: string;
  discrepancy: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
}

export function DemoSection() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    findings: Finding[];
    findingsCount: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const response = await fetch("/api/demo-analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Analysis failed");
      }

      const data = await response.json();
      setResults({
        findings: data.findings,
        findingsCount: data.findingsCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setSelectedFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setResults(null);
    setError(null);
  };

  return (
    <section id="demo" className="py-24 border-b border-gray-300 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-black mb-4 tracking-tight">
            See it catch a scope gap
          </h2>
          <p className="text-xl text-gray-700 max-w-2xl">
            Upload a Bid Set PDF and watch ScopeGuard flag the discrepancies that would've cost you money at final inspection.
          </p>
        </motion.div>

        <div className="border-2 border-gray-300 rounded-sm bg-white p-8 md:p-12">
          <AnimatePresence mode="wait">
            {!results ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-6">
                  <BidSetUpload
                    onFileSelect={handleFileSelect}
                    disabled={loading}
                  />
                </div>

                {selectedFile && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                  >
                    <div className="border border-gray-300 rounded-sm p-4 bg-gray-50">
                      <p className="text-sm font-mono font-semibold text-black mb-2">
                        Selected: <span className="font-normal">{selectedFile.name}</span>
                      </p>
                      <p className="text-xs font-mono text-gray-600">
                        Size: {(selectedFile.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                    {loading && (
                      <div className="mt-4 text-center">
                        <div className="inline-block border-2 border-black border-t-transparent animate-spin h-8 w-8 mb-3 rounded-full"></div>
                        <div className="text-sm font-semibold text-black">
                          Analyzing document...
                        </div>
                        <div className="text-xs font-mono text-gray-600 mt-1">
                          Extracting Div 14 specs and S-Sheets data
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-2 border-red-600 bg-red-50 rounded-sm p-4 mb-6"
                  >
                    <p className="text-sm font-semibold text-red-900">{error}</p>
                    <button
                      onClick={handleReset}
                      className="mt-2 text-sm font-bold text-red-900 underline"
                    >
                      Try again
                    </button>
                  </motion.div>
                )}

                <div className="text-center">
                  <p className="text-sm text-gray-700 mb-4 font-semibold">
                    We'll audit it against your contract and ASME A17.1
                  </p>
                  <TrustBadges />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <DemoResults
                  findings={results.findings}
                  findingsCount={results.findingsCount}
                />
                <div className="mt-6 text-center">
                  <button
                    onClick={handleReset}
                    className="text-sm font-bold text-black underline"
                  >
                    Analyze another file
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
