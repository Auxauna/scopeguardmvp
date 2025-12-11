"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { acceptFinding, rejectFinding } from "@/app/actions/review";

export interface Finding {
  id: string;
  finding_type: "VERIFIED_CLAIM" | "SILENT_CREEP";
  spec_requirement: string;
  actual_value: string;
  discrepancy: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  notes?: string;
}

interface FindingCardProps {
  finding: Finding;
  onUpdate: () => void;
}

export function FindingCard({ finding, onUpdate }: FindingCardProps) {
  const [loading, setLoading] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const isVerified = finding.finding_type === "VERIFIED_CLAIM";
  const isAccepted = finding.status === "ACCEPTED";
  const isRejected = finding.status === "REJECTED";

  const handleAccept = async () => {
    setLoading(true);
    try {
      const result = await acceptFinding(finding.id);
      if (result.error) {
        alert(result.error);
      } else {
        onUpdate();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      const result = await rejectFinding(finding.id, rejectReason);
      if (result.error) {
        alert(result.error);
      } else {
        setShowRejectForm(false);
        setRejectReason("");
        onUpdate();
      }
    } finally {
      setLoading(false);
    }
  };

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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`border-2 rounded-sm p-5 ${
        isVerified
          ? "border-green-600 bg-white"
          : "border-red-600 bg-white"
      } ${isAccepted ? "opacity-75" : ""} ${isRejected ? "opacity-50" : ""} ${
        finding.status === "PENDING" ? "hover:bg-gray-50" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            {isVerified ? (
              <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
            )}
            <span
              className={`text-xs font-bold px-2.5 py-1 border-2 rounded-sm ${getSeverityColor(
                finding.severity
              )}`}
            >
              {finding.severity}
            </span>
            {isAccepted && (
              <span className="text-xs text-green-900 font-bold bg-green-100 px-2 py-1 border-2 border-green-600 rounded-sm">
                ✓ Accepted
              </span>
            )}
            {isRejected && (
              <span className="text-xs text-red-900 font-bold bg-red-100 px-2 py-1 border-2 border-red-600 rounded-sm">
                ✗ Rejected
              </span>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <span className="font-bold text-black">Div 14 Requirement:</span>{" "}
              <span className="text-gray-900 font-semibold">{finding.spec_requirement}</span>
            </div>
            <div>
              <span className="font-bold text-black">S-Sheets Actual:</span>{" "}
              <span className="text-gray-900 font-mono font-semibold">{finding.actual_value}</span>
            </div>
            <div>
              <span className="font-bold text-black">Discrepancy:</span>{" "}
              <span className="text-gray-900 font-semibold">{finding.discrepancy}</span>
            </div>
          </div>

          {finding.notes && (
            <div className="mt-3 text-xs text-gray-900 bg-gray-100 p-2 border border-gray-300 rounded-sm">
              <span className="font-bold">Notes:</span> {finding.notes}
            </div>
          )}

          {showRejectForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 space-y-2"
            >
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason for rejection (optional)"
                className="w-full px-3 py-2 border-2 border-gray-300 text-sm focus:border-black rounded-sm"
                rows={2}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleReject}
                  disabled={loading}
                  className="border-2 border-red-600 bg-red-600 text-white hover:bg-red-700 font-semibold rounded-sm"
                >
                  Confirm Reject
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowRejectForm(false);
                    setRejectReason("");
                  }}
                  disabled={loading}
                  className="border-2 border-gray-300 bg-white text-black hover:bg-gray-50 font-semibold rounded-sm"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}
        </div>

        {finding.status === "PENDING" && (
          <div className="flex gap-2 ml-4 flex-shrink-0">
            <Button
              size="sm"
              variant={isVerified ? "default" : "outline"}
              onClick={handleAccept}
              disabled={loading}
              className={isVerified 
                ? "border-2 border-black bg-black text-white hover:bg-gray-900 font-semibold rounded-sm"
                : "border-2 border-gray-300 bg-white text-black hover:bg-gray-50 font-semibold rounded-sm"
              }
            >
              Accept
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setShowRejectForm(!showRejectForm)}
              disabled={loading}
              className="border-2 border-red-600 bg-red-600 text-white hover:bg-red-700 font-semibold rounded-sm"
            >
              Reject
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
