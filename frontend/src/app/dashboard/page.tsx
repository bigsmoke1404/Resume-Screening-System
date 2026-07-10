"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Users, Briefcase, TrendingUp, CheckCircle, XCircle, Clock,
  ArrowUpRight, Star, Brain
} from "lucide-react";
import { analyticsService } from "@/services/dataService";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

interface KPI {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  trend?: string;
}

function KPICard({ label, value, icon: Icon, color, trend }: KPI) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border border-white/5 bg-white/3 backdrop-blur-sm p-6 relative overflow-hidden group hover:border-${color}-500/30 transition-all`}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full bg-${color}-500/10 blur-2xl -translate-y-8 translate-x-8`} />
      <div className="relative">
        <div className={`w-11 h-11 rounded-xl bg-${color}-500/15 flex items-center justify-center mb-4`}>
          <Icon className={`w-5 h-5 text-${color}-400`} />
        </div>
        <div className="text-3xl font-black text-white mb-1">{value}</div>
        <div className="text-sm text-gray-500">{label}</div>
        {trend && (
          <div className="flex items-center gap-1 mt-2 text-emerald-400 text-xs font-medium">
            <ArrowUpRight className="w-3 h-3" />
            {trend}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/3 p-6 animate-pulse">
      <div className="w-11 h-11 rounded-xl bg-white/5 mb-4" />
      <div className="h-8 w-24 bg-white/5 rounded mb-2" />
      <div className="h-4 w-32 bg-white/5 rounded" />
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: analyticsService.getDashboard,
  });

  const { data: trendsData } = useQuery({
    queryKey: ["hiring-trends"],
    queryFn: analyticsService.getHiringTrends,
  });

  const stats = data?.data;
  const kpis: KPI[] = stats
    ? [
        { label: "Total Candidates", value: stats.kpis.totalCandidates.toLocaleString(), icon: Users, color: "blue", trend: "+12% this month" },
        { label: "Open Positions", value: stats.kpis.openJobs, icon: Briefcase, color: "purple", trend: "+3 this week" },
        { label: "Avg. Match Score", value: `${stats.kpis.avgMatchScore}%`, icon: Star, color: "cyan", trend: "+2.4pts" },
        { label: "Interview Ready", value: stats.kpis.interviewReady, icon: CheckCircle, color: "emerald" },
        { label: "Hired This Quarter", value: stats.kpis.hired, icon: TrendingUp, color: "violet" },
        { label: "Rejected", value: stats.kpis.rejected, icon: XCircle, color: "red" },
      ]
    : [];

  const pipelineData = stats
    ? Object.entries(stats.pipeline).map(([name, value]) => ({
        name: name.charAt(0) + name.slice(1).toLowerCase(),
        value,
      }))
    : [];

  const topSkillsData = stats?.topSkills || [];
  const trends = trendsData?.data || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Dashboard</h1>
          <p className="text-gray-400 mt-1">Real-time recruitment analytics and insights</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-sm">
          <Brain className="w-4 h-4" />
          AI-Powered Insights
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : kpis.map((kpi) => <KPICard key={kpi.label} {...kpi} />)}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Hiring Trends */}
        <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/3 backdrop-blur-sm p-6">
          <h3 className="font-bold text-white mb-6">Hiring Trends (12 Weeks)</h3>
          {trends.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="week" tick={{ fill: "#6b7280", fontSize: 11 }} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#111827", border: "1px solid #374151", borderRadius: 12 }}
                  labelStyle={{ color: "#e5e7eb" }}
                />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} dot={false} name="Applications" />
                <Line type="monotone" dataKey="hired" stroke="#10b981" strokeWidth={2} dot={false} name="Hired" />
                <Line type="monotone" dataKey="rejected" stroke="#ef4444" strokeWidth={2} dot={false} name="Rejected" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-600">No trend data yet</div>
          )}
        </div>

        {/* Pipeline Pie Chart */}
        <div className="rounded-2xl border border-white/5 bg-white/3 backdrop-blur-sm p-6">
          <h3 className="font-bold text-white mb-6">Candidate Pipeline</h3>
          {pipelineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pipelineData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {pipelineData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#111827", border: "1px solid #374151", borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-600">No data yet</div>
          )}
          <div className="space-y-2 mt-4">
            {pipelineData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-gray-400">{item.name}</span>
                </div>
                <span className="text-white font-medium">{item.value as number}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Skills */}
      <div className="rounded-2xl border border-white/5 bg-white/3 backdrop-blur-sm p-6">
        <h3 className="font-bold text-white mb-6">Top Skills in Talent Pool</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={topSkillsData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" horizontal={false} />
            <XAxis type="number" tick={{ fill: "#6b7280", fontSize: 11 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: "#9ca3af", fontSize: 12 }} width={100} />
            <Tooltip contentStyle={{ backgroundColor: "#111827", border: "1px solid #374151", borderRadius: 12 }} />
            <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Candidates" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Applications */}
      {stats?.recentApplications && stats.recentApplications.length > 0 && (
        <div className="rounded-2xl border border-white/5 bg-white/3 backdrop-blur-sm p-6">
          <h3 className="font-bold text-white mb-6">Recent Applications</h3>
          <div className="divide-y divide-white/5">
            {stats.recentApplications.map((app: any) => (
              <div key={app.id} className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                    {app.candidate?.user?.name?.charAt(0) || "?"}
                  </div>
                  <div>
                    <div className="font-medium text-white">{app.candidate?.user?.name}</div>
                    <div className="text-sm text-gray-500">{app.job?.title}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {app.matchScore && (
                    <div className="text-sm font-medium text-blue-400">
                      {app.matchScore.toFixed(0)}% match
                    </div>
                  )}
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    app.status === "HIRED" ? "bg-emerald-500/15 text-emerald-400" :
                    app.status === "REJECTED" ? "bg-red-500/15 text-red-400" :
                    app.status === "INTERVIEWING" ? "bg-blue-500/15 text-blue-400" :
                    "bg-gray-500/15 text-gray-400"
                  }`}>
                    {app.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
