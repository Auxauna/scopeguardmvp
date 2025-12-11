"use client";

import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Finding {
  finding_type: "VERIFIED_CLAIM" | "SILENT_CREEP";
  spec_requirement: string;
  actual_value: string;
  discrepancy: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
}

interface DemoResultsProps {
  findings: Finding[];
  findingsCount: number;
}

export function DemoResults({ findings, findingsCount }: DemoResultsProps) {
  const verifiedClaims = findings.filter(
    (f) => f.finding_type === "VERIFIED_CLAIM"
  );
  const silentCreeps = findings.filter(
    (f) => f.finding_type === "SILENT_CREEP"
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "HIGH":
        return "bg-red-100 text-red-900 border-red-400";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-900 border-yellow-400";
      case "LOW":
        return "bg-blue-100 text-blue-900 border-blue-400";
      default:
        return "bg-gray-100 text-gray-900 border-gray-400";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="border-2 border-gray-300 rounded-sm p-6 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-black">
            Analysis Complete
          </h3>
          <div className="text-sm font-mono font-semibold text-gray-700">
            {findingsCount} findings detected
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="border-2 border-green-600 rounded-sm bg-white p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <span className="font-bold text-green-900">
                Verified Claims
              </span>
            </div>
            <div className="text-3xl font-bold font-mono text-green-600">
              {verifiedClaims.length}
            </div>
            <div className="text-xs text-gray-700 mt-1 font-semibold">
              Requirements match specifications
            </div>
          </div>
          <div className="border-2 border-red-600 rounded-sm bg-white p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="font-bold text-red-900">Silent Creeps</span>
            </div>
            <div className="text-3xl font-bold font-mono text-red-600">
              {silentCreeps.length}
            </div>
            <div className="text-xs text-gray-700 mt-1 font-semibold">
              Potential scope gaps detected
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border-2 border-green-600 rounded-sm p-6 bg-white">
          <h4 className="font-bold text-green-900 mb-4 flex items-center gap-2 text-lg">
            <CheckCircle2 className="h-5 w-5" />
            Verified Claims ({verifiedClaims.length})
          </h4>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {verifiedClaims.length > 0 ? (
              verifiedClaims.map((finding, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="border border-green-600 rounded-sm bg-gray-50 p-3"
                >
                  <div className="text-sm font-semibold text-black mb-1">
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
              <p className="text-sm text-gray-500 font-semibold">No verified claims</p>
            )}
          </div>
        </div>

        <div className="border-2 border-red-600 rounded-sm p-6 bg-white">
          <h4 className="font-bold text-red-900 mb-4 flex items-center gap-2 text-lg">
            <AlertTriangle className="h-5 w-5" />
            Silent Creeps ({silentCreeps.length})
          </h4>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {silentCreeps.length > 0 ? (
              silentCreeps.map((finding, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="border border-red-600 rounded-sm bg-gray-50 p-3"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-sm font-semibold text-black flex-1">
                      {finding.spec_requirement}
                    </div>
                    <span
                      className={`text-xs font-bold px-2 py-1 border rounded-sm ml-2 ${getSeverityColor(
                        finding.severity
                      )}`}
                    >
                      {finding.severity}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-gray-700 mb-1">
                    {finding.actual_value}
                  </div>
                  <div className="text-xs font-bold text-red-900">
                    ⚠ {finding.discrepancy}
                  </div>
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-gray-500 font-semibold">No silent creeps detected</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-2 border-black rounded-sm p-6 bg-black text-white text-center">
        <p className="text-gray-200 mb-4 font-semibold">
          This is a preview of what ScopeGuard would find in your actual Bid Set. Create a project to save and review these findings.
        </p>
        <Link href="/dashboard">
          <Button size="lg" className="border-2 border-white bg-white text-black hover:bg-gray-100 font-semibold rounded-sm">
            Create Your First Project
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
