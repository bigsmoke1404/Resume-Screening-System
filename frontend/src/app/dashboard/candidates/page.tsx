"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, Filter, Users, Star, MapPin, Briefcase, GraduationCap, ChevronLeft, ChevronRight } from "lucide-react";
import { candidateService } from "@/services/dataService";
import Link from "next/link";

const MATCH_COLORS = (score: number) => {
  if (score >= 80) return "text-emerald-400 bg-emerald-500/10";
  if (score >= 60) return "text-blue-400 bg-blue-500/10";
  if (score >= 40) return "text-yellow-400 bg-yellow-500/10";
  return "text-red-400 bg-red-500/10";
};

export default function CandidatesPage() {
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [page, setPage] = useState(1);
  const limit = 12;

  const { data, isLoading } = useQuery({
    queryKey: ["candidates", search, skillFilter, page],
    queryFn: () =>
      candidateService.getAll({
        search,
        skill: skillFilter,
        page: String(page),
        limit: String(limit),
      }),
    staleTime: 30000,
  });

  const candidates = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Candidates</h1>
          <p className="text-gray-400 mt-1">{meta?.total ?? 0} candidates in talent pool</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={skillFilter}
            onChange={(e) => { setSkillFilter(e.target.value); setPage(1); }}
            placeholder="Filter by skill..."
            className="pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm w-44"
          />
        </div>
      </div>

      {/* Candidate Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-52 rounded-2xl bg-white/3 animate-pulse" />
          ))}
        </div>
      ) : candidates.length === 0 ? (
        <div className="text-center py-24">
          <Users className="w-12 h-12 mx-auto text-gray-700 mb-4" />
          <h3 className="text-white font-semibold mb-2">No candidates found</h3>
          <p className="text-gray-500 text-sm">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {candidates.map((candidate: any, i: number) => {
              const latestApp = candidate.applications?.[0];
              const topSkills = candidate.skills?.slice(0, 4) || [];
              const latestEdu = candidate.education?.[0];
              const latestExp = candidate.experience?.[0];

              return (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link href={`/dashboard/candidates/${candidate.id}`}>
                    <div className="rounded-2xl border border-white/5 bg-white/3 p-6 hover:border-blue-500/30 hover:bg-blue-500/3 transition-all cursor-pointer group">
                      {/* Avatar & Name */}
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-black text-lg flex-shrink-0 group-hover:scale-105 transition-transform">
                          {candidate.user?.name?.charAt(0) || "?"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-white truncate group-hover:text-blue-400 transition-colors">
                            {candidate.user?.name}
                          </h3>
                          <p className="text-sm text-gray-500 truncate">{candidate.user?.email}</p>
                          {latestApp?.matchScore && (
                            <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-bold ${MATCH_COLORS(latestApp.matchScore)}`}>
                              <Star className="w-3 h-3" />
                              {latestApp.matchScore.toFixed(0)}% match
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="space-y-2 mb-4">
                        {latestEdu && (
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <GraduationCap className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">{latestEdu.degree} — {latestEdu.institution}</span>
                          </div>
                        )}
                        {latestExp && (
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">{latestExp.title} at {latestExp.company}</span>
                          </div>
                        )}
                        {candidate.address && (
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">{candidate.address}</span>
                          </div>
                        )}
                      </div>

                      {/* Skills */}
                      {topSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {topSkills.map((cs: any) => (
                            <span key={cs.skill?.id} className="px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-400 text-xs">
                              {cs.skill?.name}
                            </span>
                          ))}
                          {candidate.skills?.length > 4 && (
                            <span className="px-2 py-0.5 rounded-lg bg-white/5 text-gray-500 text-xs">
                              +{candidate.skills.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:border-white/20 disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-gray-400">Page {page} of {meta.totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={page === meta.totalPages}
                className="p-2 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:border-white/20 disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
