import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";

const statusStyles = {
  Pending: "bg-amber-500/15 text-amber-300 border-amber-400/20",
  Selected: "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
  Rejected: "bg-rose-500/15 text-rose-300 border-rose-400/20",
};

export default function ApplicationTrackingPage() {
  const location = useLocation();
  const [trackingId, setTrackingId] = useState(location.state?.trackingId || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [application, setApplication] = useState(null);

  useEffect(() => {
    if (location.state?.trackingId) {
      setTrackingId(location.state.trackingId);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedTrackingId = trackingId.trim().toUpperCase();

    if (!cleanedTrackingId) {
      setError("Please enter your application ID.");
      setApplication(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setApplication(null);

      const res = await fetch(`/api/applications/track/${encodeURIComponent(cleanedTrackingId)}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch application status");
      }

      setApplication(data.application);
    } catch (trackError) {
      setError(trackError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_36%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
        <p className="text-center text-xs uppercase tracking-[0.35em] text-cyan-300">Candidate Tracking</p>
        <h1 className="mt-3 text-center text-3xl font-bold sm:text-4xl">Track your application</h1>
        <p className="mt-3 text-center text-slate-300">
          Enter the application ID you received after submission to check the current status.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            placeholder="Enter application ID"
            className="flex-1 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 uppercase tracking-[0.2em] text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-cyan-300"
            disabled={loading}
          >
            {loading ? "Checking..." : "Check Status"}
          </button>
        </form>

        {loading && (
          <div className="mt-6 flex items-center justify-center rounded-2xl border border-white/10 bg-slate-950/60 py-10">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-rose-200">
            {error}
          </div>
        )}

        {application && (
          <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-400">Application ID</p>
                <h2 className="text-2xl font-bold tracking-[0.2em]">{application.trackingId}</h2>
              </div>
              <span className={`rounded-full border px-3 py-1 text-sm font-medium ${statusStyles[application.status] || statusStyles.Pending}`}>
                {application.status}
              </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-400">Candidate Name</p>
                <p className="mt-1 font-semibold text-white">{application.fullName}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-400">Position Applied</p>
                <p className="mt-1 font-semibold text-white">{application.positionApplied}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-400">Submitted At</p>
                <p className="mt-1 font-semibold text-white">
                  {application.createdAt ? new Date(application.createdAt).toLocaleString() : "N/A"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-400">Last Updated</p>
                <p className="mt-1 font-semibold text-white">
                  {application.updatedAt ? new Date(application.updatedAt).toLocaleString() : "N/A"}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {/* <Link
            to="/apply"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            Apply Again
          </Link> */}
          <Link
            to="/"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}