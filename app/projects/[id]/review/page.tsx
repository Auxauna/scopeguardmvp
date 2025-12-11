"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Navigation } from "@/components/nav/Navigation";
import { FindingCard } from "@/components/review/FindingCard";
import { ComparisonView } from "@/components/review/ComparisonView";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw, FileText, Building2, Calendar } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

interface Project {
  id: string;
  name: string;
  gc_name: string;
  status: string;
  bid_date?: string;
  created_at: string;
}

interface Finding {
  id: string;
  finding_type: "VERIFIED_CLAIM" | "SILENT_CREEP";
  spec_requirement: string;
  actual_value: string;
  discrepancy: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  notes?: string;
}

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const loadData = async () => {
    try {
      const { supabase } = await import("@/lib/supabase");

      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single();

      if (projectError) throw projectError;
      setProject(projectData);

      const { data: findingsData, error: findingsError } = await supabase
        .from("diff_findings")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (findingsError) throw findingsError;
      setFindings(findingsData || []);
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      loadData();
    }
  }, [projectId]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ projectId }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || "Analysis failed");
        return;
      }

      setTimeout(() => {
        loadData();
      }, 2000);
    } catch (error) {
      alert("An error occurred during analysis");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block border-2 border-black border-t-transparent animate-spin h-8 w-8 mb-4 rounded-full"></div>
          <p className="text-black font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-900 font-semibold">Project not found</p>
          <Link href="/dashboard" className="text-black font-bold mt-4 inline-block underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const pendingFindings = findings.filter((f) => f.status === "PENDING");
  const verifiedClaims = findings.filter(
    (f) => f.finding_type === "VERIFIED_CLAIM"
  );
  const silentCreeps = findings.filter(
    (f) => f.finding_type === "SILENT_CREEP"
  );

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Link
            href="/dashboard"
            className="inline-flex items-center text-sm font-bold text-black hover:text-gray-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Dashboard
          </Link>
          <div className="border-2 border-gray-300 rounded-sm bg-white p-6">
            <h1 className="text-3xl md:text-4xl font-bold text-black mb-2 tracking-tight">{project.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-900 font-semibold">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                <span>{project.gc_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span className="font-mono">Bid Date: {new Date(project.bid_date || project.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span className="uppercase">{project.status.replace("_", " ")}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {findings.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="border-2 border-gray-300 rounded-sm bg-white p-12 text-center"
          >
            <FileText className="h-16 w-16 text-black mx-auto mb-4" />
            <h3 className="text-xl font-bold text-black mb-2">
              No analysis has been run yet
            </h3>
            <p className="text-gray-700 mb-6 font-semibold">
              Click the button below to analyze this project and detect scope gaps.
            </p>
            <Button onClick={handleAnalyze} disabled={analyzing} size="lg" className="border-2 border-black bg-black text-white hover:bg-gray-900 font-semibold rounded-sm">
              {analyzing ? (
                <>
                  <div className="inline-block border-2 border-white border-t-transparent animate-spin h-4 w-4 mr-2 rounded-full"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Run Analysis
                </>
              )}
            </Button>
          </motion.div>
        )}

        {findings.length > 0 && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 border-2 border-gray-300 rounded-sm bg-white p-6"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold font-mono text-black">
                    {findings.length}
                  </div>
                  <div className="text-sm text-gray-700 font-semibold">Total Findings</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold font-mono text-green-600">
                    {verifiedClaims.length}
                  </div>
                  <div className="text-sm text-gray-700 font-semibold">Verified Claims</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold font-mono text-red-600">
                    {silentCreeps.length}
                  </div>
                  <div className="text-sm text-gray-700 font-semibold">Silent Creeps</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold font-mono text-blue-600">
                    {pendingFindings.length}
                  </div>
                  <div className="text-sm text-gray-700 font-semibold">Pending Review</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6"
            >
              <ComparisonView findings={findings} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="border-2 border-gray-300 rounded-sm bg-white"
            >
              <div className="p-6 border-b-2 border-gray-300">
                <h2 className="text-xl font-bold text-black">
                  Findings Review
                </h2>
                <p className="text-sm text-gray-700 mt-1 font-semibold">
                  Review each finding and accept or reject it
                </p>
              </div>

              <div className="p-6 space-y-4">
                {findings.map((finding, idx) => (
                  <motion.div
                    key={finding.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <FindingCard finding={finding} onUpdate={loadData} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
