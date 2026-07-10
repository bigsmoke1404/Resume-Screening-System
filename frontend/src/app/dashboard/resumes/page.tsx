"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, File, CheckCircle, X, Loader2, Eye, Trash2, Clock } from "lucide-react";
import { resumeService } from "@/services/dataService";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import Link from "next/link";

interface UploadedFile {
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
}

export default function ResumesPage() {
  const queryClient = useQueryClient();
  const { user } = useSelector((state: RootState) => state.auth);
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const candidateId = (user as any)?.candidate?.id;

  const { data: resumesData, isLoading } = useQuery({
    queryKey: ["resumes", candidateId],
    queryFn: () => candidateId ? resumeService.getByCandidate(candidateId) : null,
    enabled: !!candidateId,
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ file, candidateId }: { file: File; candidateId: string }) => {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("candidateId", candidateId);
      return resumeService.upload(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({ file, status: "pending" as const }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"], "text/plain": [".txt"] },
    maxFiles: 10,
    maxSize: 10 * 1024 * 1024,
  });

  const handleUploadAll = async () => {
    if (!candidateId) return;
    for (let i = 0; i < files.length; i++) {
      if (files[i].status !== "pending") continue;
      setFiles((prev) => prev.map((f, idx) => idx === i ? { ...f, status: "uploading" } : f));
      try {
        await uploadMutation.mutateAsync({ file: files[i].file, candidateId });
        setFiles((prev) => prev.map((f, idx) => idx === i ? { ...f, status: "success" } : f));
      } catch {
        setFiles((prev) => prev.map((f, idx) => idx === i ? { ...f, status: "error", error: "Upload failed" } : f));
      }
    }
  };

  const removeFile = (index: number) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const resumes = resumesData?.data || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">Resume Management</h1>
        <p className="text-gray-400 mt-1">Upload, manage, and track resume versions</p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
          isDragActive
            ? "border-blue-500 bg-blue-500/10"
            : "border-white/10 hover:border-blue-500/50 hover:bg-blue-500/5"
        }`}
      >
        <input {...getInputProps()} />
        <motion.div
          animate={{ scale: isDragActive ? 1.05 : 1 }}
          transition={{ duration: 0.2 }}
        >
          <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragActive ? "text-blue-400" : "text-gray-600"}`} />
          <p className="text-white font-semibold text-lg">
            {isDragActive ? "Drop files here..." : "Drag & drop resumes here"}
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Supports PDF, DOCX, TXT — up to 10MB each, max 10 files at once
          </p>
          <button className="mt-6 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-colors">
            Browse Files
          </button>
        </motion.div>
      </div>

      {/* Staged Files */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-white/5 bg-white/3 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-white">{files.length} file(s) staged</h3>
              <button
                onClick={handleUploadAll}
                disabled={files.every((f) => f.status !== "pending")}
                className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900 text-white rounded-xl text-sm font-medium transition-colors"
              >
                <Upload className="w-4 h-4" />
                Upload All
              </button>
            </div>
            <div className="space-y-3">
              {files.map((uf, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/5">
                  <File className="w-5 h-5 text-blue-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{uf.file.name}</p>
                    <p className="text-xs text-gray-500">{(uf.file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {uf.status === "uploading" && <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />}
                    {uf.status === "success" && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                    {uf.status === "error" && <span className="text-xs text-red-400">{uf.error}</span>}
                    {uf.status === "pending" && (
                      <button onClick={() => removeFile(i)} className="text-gray-600 hover:text-red-400 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Existing Resumes */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Uploaded Resumes</h2>
        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-white/3 animate-pulse" />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-16 text-gray-600">
            No resumes uploaded yet. Start by uploading above.
          </div>
        ) : (
          <div className="grid gap-4">
            {resumes.map((resume: any) => (
              <div key={resume.id} className="rounded-2xl border border-white/5 bg-white/3 p-5 flex items-center justify-between group hover:border-blue-500/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <File className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{resume.fileName}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(resume.createdAt).toLocaleDateString()}
                      </span>
                      {resume.isPrimary && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 font-medium">
                          Primary
                        </span>
                      )}
                      <span className="text-xs text-gray-600">
                        v{resume.versions?.length || 1}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a
                    href={resume.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                  >
                    <Eye className="w-4 h-4" />
                  </a>
                  <button className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
