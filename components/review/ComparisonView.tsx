"use client";

import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { Finding } from "./FindingCard";

interface ComparisonViewProps {
  findings: Finding[];
}

export function ComparisonView({ findings }: ComparisonViewProps) {
  const verifiedClaims = findings.filter(
    (f) => f.finding_type === "VERIFIED_CLAIM"
  );
  const silentCreeps = findings.filter(
    (f) => f.finding_type === "SILENT_CREEP"
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="border-2 border-green-600 rounded-sm bg-white p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="border-2 border-green-600 bg-green-600 p-2 rounded-sm">
            <CheckCircle2 className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-lg font-bold text-green-900">
            Verified Claims ({verifiedClaims.length})
          </h3>
        </div>
        <div className="space-y-3 text-sm max-h-64 overflow-y-auto">
          {verifiedClaims.length > 0 ? (
            verifiedClaims.map((finding, idx) => (
              <motion.div
                key={finding.id || idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="border border-green-600 rounded-sm bg-gray-50 p-3"
              >
                <div className="font-semibold text-black mb-1">
                  {finding.spec_requirement}
                </div>
                <div className="text-xs font-mono text-gray-700 mb-1">
                  {finding.actual_value}
                </div>
                <div className="text-xs font-bold text-green-900">
                  ✓ {finding.discrepancy}
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-gray-700 font-semibold">No verified claims</p>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="border-2 border-red-600 rounded-sm bg-white p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="border-2 border-red-600 bg-red-600 p-2 rounded-sm">
            <AlertTriangle className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-lg font-bold text-red-900">
            Silent Creeps ({silentCreeps.length})
          </h3>
        </div>
        <div className="space-y-3 text-sm max-h-64 overflow-y-auto">
          {silentCreeps.length > 0 ? (
            silentCreeps.map((finding, idx) => (
              <motion.div
                key={finding.id || idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="border border-red-600 rounded-sm bg-gray-50 p-3"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="font-semibold text-black flex-1">
                    {finding.spec_requirement}
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-1 border-2 rounded-sm ml-2 ${
                      finding.severity === "HIGH"
                        ? "bg-red-100 text-red-900 border-red-400"
                        : finding.severity === "MEDIUM"
                        ? "bg-yellow-100 text-yellow-900 border-yellow-400"
                        : "bg-blue-100 text-blue-900 border-blue-400"
                    }`}
                  >
                    {finding.severity}
                  </span>
                </div>
                <div className="text-xs font-mono text-gray-700 mb-1">{finding.actual_value}</div>
                <div className="text-xs font-bold text-red-900">
                  ⚠ {finding.discrepancy}
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-gray-700 font-semibold">No silent creeps detected</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
