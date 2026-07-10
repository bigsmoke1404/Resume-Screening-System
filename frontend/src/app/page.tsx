"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Brain, Users, Zap, BarChart3, Shield, Star } from "lucide-react";

const features = [
  { icon: Brain, title: "AI Resume Parsing", desc: "Automatically extract name, skills, education, and experience using spaCy NER and BERT." },
  { icon: Zap, title: "Semantic Matching", desc: "Rank candidates using Sentence Transformers and cosine similarity against job descriptions." },
  { icon: Users, title: "Candidate Pipeline", desc: "Manage your full recruitment funnel from application to offer with real-time status tracking." },
  { icon: BarChart3, title: "Hiring Analytics", desc: "Visualize your recruitment data with interactive charts, KPIs, and trend analysis." },
  { icon: Brain, title: "OpenAI Evaluation", desc: "GPT-4o generated candidate summaries, interview questions, and hiring recommendations." },
  { icon: Shield, title: "Enterprise Security", desc: "Role-based access control, JWT authentication, audit logs, and rate limiting built-in." },
];

const stats = [
  { label: "Resumes Analyzed", value: "2M+" },
  { label: "Time Saved", value: "80%" },
  { label: "Match Accuracy", value: "94%" },
  { label: "Companies Trust Us", value: "500+" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 w-[700px] h-[700px] rounded-full bg-purple-600/15 blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">TalentLens AI</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
          <Link href="#features" className="hover:text-white transition-colors">Features</Link>
          <Link href="#analytics" className="hover:text-white transition-colors">Analytics</Link>
          <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-gray-300 hover:text-white transition-colors px-4 py-2">
            Sign In
          </Link>
          <Link href="/register" className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm mb-8">
            <Star className="w-3.5 h-3.5" />
            <span>Powered by GPT-4o + Sentence Transformers</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-none">
            Hire Smarter,<br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Not Harder
            </span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            TalentLens AI automatically parses resumes, ranks candidates with semantic matching,
            and generates AI-powered hiring recommendations — cutting your time-to-hire by 80%.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 border border-white/10 hover:border-white/20 text-gray-300 hover:text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all"
            >
              View Demo Dashboard
            </Link>
          </div>
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/5 bg-white/3 backdrop-blur-sm p-6">
              <div className="text-3xl font-black text-white mb-1">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black tracking-tight mb-4">
            Everything Your Recruitment Team Needs
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Built for modern HR teams, TalentLens combines the power of AI with intuitive design.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group relative rounded-2xl border border-white/5 bg-white/3 backdrop-blur-sm p-8 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Footer */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="rounded-3xl border border-white/5 bg-gradient-to-b from-blue-600/10 to-purple-600/10 p-16">
          <h2 className="text-4xl font-black tracking-tight mb-4">
            Ready to Transform Your Hiring?
          </h2>
          <p className="text-gray-400 mb-8">
            Join 500+ companies using TalentLens AI to find top talent faster.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
          >
            Get Started for Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
