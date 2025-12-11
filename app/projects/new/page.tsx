"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navigation } from "@/components/nav/Navigation";
import { BidSetUpload } from "@/components/upload/BidSetUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProject } from "@/app/actions/upload";
import { motion } from "framer-motion";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";

export default function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    gc_name: "",
    bid_date: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      alert("Please upload a PDF file");
      return;
    }

    setLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("gc_name", formData.gc_name);
      formDataToSend.append("bid_date", formData.bid_date);
      formDataToSend.append("file", selectedFile);

      const result = await createProject(formDataToSend);
      
      if (result.error) {
        alert(result.error);
      } else {
        router.push(`/projects/${result.projectId}/review`);
      }
    } catch (error) {
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="border-2 border-gray-300 rounded-sm bg-white p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="border-2 border-black bg-black p-3 rounded-sm">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-black tracking-tight">
                Create New Project
              </h1>
              <p className="text-sm text-gray-700 mt-1 font-semibold">
                Upload a Bid Set PDF to start analyzing scope gaps
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Label htmlFor="name" className="font-bold text-black">Project Name</Label>
              <Input
                id="name"
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Downtown Office Tower"
                className="mt-2 border-2 border-gray-300 rounded-sm focus:border-black"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Label htmlFor="gc_name" className="font-bold text-black">General Contractor</Label>
              <Input
                id="gc_name"
                type="text"
                required
                value={formData.gc_name}
                onChange={(e) =>
                  setFormData({ ...formData, gc_name: e.target.value })
                }
                placeholder="e.g., Turner Construction"
                className="mt-2 border-2 border-gray-300 rounded-sm focus:border-black"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Label htmlFor="bid_date" className="font-bold text-black">Bid Date</Label>
              <Input
                id="bid_date"
                type="date"
                required
                value={formData.bid_date}
                onChange={(e) =>
                  setFormData({ ...formData, bid_date: e.target.value })
                }
                className="mt-2 border-2 border-gray-300 rounded-sm focus:border-black"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Label className="font-bold text-black">Bid Set PDF</Label>
              <div className="mt-2">
                <BidSetUpload
                  onFileSelect={(file) => setSelectedFile(file)}
                  disabled={loading}
                />
              </div>
              {selectedFile && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-2 text-sm font-mono font-semibold text-black"
                >
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
                </motion.p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex justify-end space-x-4 pt-4"
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
                className="border-2 border-gray-300 bg-white text-black hover:bg-gray-50 font-semibold rounded-sm"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || !selectedFile}
                className="border-2 border-black bg-black text-white hover:bg-gray-900 font-semibold rounded-sm"
              >
                {loading ? "Creating..." : "Create Project"}
              </Button>
            </motion.div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
