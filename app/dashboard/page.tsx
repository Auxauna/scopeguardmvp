"use client";

import { useEffect, useState } from "react";
import { Navigation } from "@/components/nav/Navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, FileText, Calendar, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Project {
  id: string;
  name: string;
  gc_name: string;
  bid_date: string;
  status: string;
  created_at: string;
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProjects() {
      const supabase = (await import("@/lib/supabase")).supabase;
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setProjects(data);
      }
      setLoading(false);
    }
    loadProjects();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-900 border-gray-400";
      case "processing":
        return "bg-blue-100 text-blue-900 border-blue-400";
      case "ready_for_review":
        return "bg-yellow-100 text-yellow-900 border-yellow-400";
      case "complete":
        return "bg-green-100 text-green-900 border-green-400";
      default:
        return "bg-gray-100 text-gray-900 border-gray-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "draft":
        return "Draft";
      case "processing":
        return "Processing";
      case "ready_for_review":
        return "Ready for Review";
      case "complete":
        return "Complete";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-black mb-2 tracking-tight">Projects</h1>
            <p className="text-lg text-gray-700 font-semibold">
              Manage your scope audits and findings
            </p>
          </div>
          <Link href="/projects/new">
            <Button size="lg" className="border-2 border-black bg-black text-white hover:bg-gray-900 font-semibold rounded-sm">
              <Plus className="mr-2 h-5 w-5" />
              New Project
            </Button>
          </Link>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block border-2 border-black border-t-transparent animate-spin h-8 w-8 rounded-full"></div>
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link href={`/projects/${project.id}/review`}>
                  <div className="border-2 border-gray-300 rounded-sm bg-white p-6 h-full flex flex-col hover:border-gray-400 hover:bg-gray-50 transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-black mb-2">
                          {project.name}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-700 mb-2 font-semibold">
                          <Building2 className="h-4 w-4" />
                          <span>{project.gc_name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-700 font-semibold">
                          <Calendar className="h-4 w-4" />
                          <span className="font-mono">
                            {new Date(project.bid_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center px-3 py-1 text-xs font-bold border-2 rounded-sm ${getStatusColor(
                          project.status
                        )}`}
                      >
                        {getStatusLabel(project.status)}
                      </span>
                    </div>
                    <div className="mt-auto pt-4 border-t border-gray-300">
                      <div className="flex items-center text-sm text-black font-semibold">
                        <FileText className="h-4 w-4 mr-2" />
                        View Analysis
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 border-2 border-gray-300 rounded-sm bg-white p-12"
          >
            <FileText className="h-16 w-16 text-black mx-auto mb-4" />
            <h3 className="text-xl font-bold text-black mb-2">
              No projects yet
            </h3>
            <p className="text-gray-700 mb-6 font-semibold">
              Get started by creating your first project and uploading a Bid Set
            </p>
            <Link href="/projects/new">
              <Button size="lg" className="border-2 border-black bg-black text-white hover:bg-gray-900 font-semibold rounded-sm">
                <Plus className="mr-2 h-5 w-5" />
                Create Your First Project
              </Button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
