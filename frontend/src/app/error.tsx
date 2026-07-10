"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <h1 className="text-3xl font-black text-white mb-3">Something Went Wrong</h1>
        <p className="text-gray-400 max-w-md mx-auto mb-8">
          {error.message || "An unexpected error occurred. Our team has been notified."}
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-all"
          >
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="border border-white/10 hover:border-white/20 text-gray-300 hover:text-white px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
