"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

interface BidSetUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export function BidSetUpload({ onFileSelect, disabled }: BidSetUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      setFileName(file.name);
      onFileSelect(file);
    } else {
      alert("Please upload a PDF file");
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setFileName(file.name);
      onFileSelect(file);
    } else {
      alert("Please upload a PDF file");
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-sm p-8 text-center transition-colors ${
          isDragging
            ? "border-black bg-gray-100"
            : "border-gray-300 hover:bg-gray-50"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <Upload className="mx-auto h-12 w-12 text-black" />
        <div className="mt-4">
          <p className="text-sm font-bold text-black">
            {fileName ? (
              <span className="font-mono">{fileName}</span>
            ) : (
              <>
                <span className="font-bold">Click to upload</span>{" "}
                or drag and drop
              </>
            )}
          </p>
          <p className="text-xs font-mono text-gray-600 mt-1">PDF files only</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />
      </div>
    </div>
  );
}
