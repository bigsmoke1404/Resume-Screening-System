"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Filter, MapPin, DollarSign, Clock, Users, MoreVertical, Edit, Trash2, Copy, Archive } from "lucide-react";
import { jobService } from "@/services/dataService";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  OPEN: "text-emerald-400 bg-emerald-500/10",
  CLOSED: "text-gray-400 bg-gray-500/10",
  DRAFT: "text-yellow-400 bg-yellow-500/10",
  ARCHIVED: "text-red-400 bg-red-500/10",
};

export default function JobsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["jobs", search, statusFilter],
    queryFn: () => jobService.getAll({ search, status: statusFilter }),
    staleTime: 30000,
  });

  const deleteMutation = useMutation({
    mutationFn: jobService.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });

  const duplicateMutation = useMutation({
    mutationFn: jobService.duplicate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs"] }),
  });

  const jobs = data?.data || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Job Postings</h1>
          <p className="text-gray-400 mt-1">{data?.meta?.total ?? 0} active positions</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          Post New Job
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
        >
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="DRAFT">Draft</option>
          <option value="CLOSED">Closed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Job Cards */}
      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/3 animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-white/3 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-gray-600" />
          </div>
          <h3 className="text-white font-semibold mb-2">No jobs found</h3>
          <p className="text-gray-500 text-sm">Create your first job posting to start screening candidates.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {jobs.map((job: any, i: number) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="relative rounded-2xl border border-white/5 bg-white/3 p-6 hover:border-blue-500/20 transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Link
                        href={`/dashboard/jobs/${job.id}`}
                        className="font-bold text-white text-lg hover:text-blue-400 transition-colors"
                      >
                        {job.title}
                      </Link>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[job.status]}`}>
                        {job.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      {job.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {job.location}
                        </span>
                      )}
                      {(job.salaryMin || job.salaryMax) && (
                        <span className="flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5" />
                          {job.salaryMin && `$${(job.salaryMin / 1000).toFixed(0)}k`}
                          {job.salaryMax && ` – $${(job.salaryMax / 1000).toFixed(0)}k`}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {job.employmentType?.replace("_", " ")}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        {job._count?.applications ?? 0} applicants
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {job.requiredSkills?.slice(0, 6).map((skill: string) => (
                        <span key={skill} className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 text-xs font-medium">
                          {skill}
                        </span>
                      ))}
                      {job.requiredSkills?.length > 6 && (
                        <span className="px-2.5 py-1 rounded-lg bg-white/5 text-gray-500 text-xs">
                          +{job.requiredSkills.length - 6} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setActiveMenu(activeMenu === job.id ? null : job.id)}
                      className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-all"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    <AnimatePresence>
                      {activeMenu === job.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -5 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -5 }}
                          className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-white/10 bg-[#111827] shadow-xl"
                        >
                          <Link href={`/dashboard/jobs/${job.id}/edit`} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all">
                            <Edit className="w-4 h-4" /> Edit Job
                          </Link>
                          <button onClick={() => duplicateMutation.mutate(job.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all">
                            <Copy className="w-4 h-4" /> Duplicate
                          </button>
                          <button onClick={() => deleteMutation.mutate(job.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-all">
                            <Trash2 className="w-4 h-4" /> Archive
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
