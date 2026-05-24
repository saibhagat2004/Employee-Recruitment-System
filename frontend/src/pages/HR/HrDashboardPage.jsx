import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const HrDashboardPage = ({ authUser }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/applications", { credentials: "include" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load applications");
      }

      setApplications(data.applications || []);
    } catch (loadError) {
      setError(loadError.message);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const counts = useMemo(() => {
    return applications.reduce(
      (accumulator, application) => {
        accumulator.total += 1;
        if (application.status === "Pending") accumulator.pending += 1;
        if (application.status === "Selected") accumulator.selected += 1;
        if (application.status === "Rejected") accumulator.rejected += 1;
        return accumulator;
      },
      { total: 0, pending: 0, selected: 0, rejected: 0 }
    );
  }, [applications]);
  const statusStyles = {
    Pending: "bg-amber-500/15 text-amber-300 border-amber-400/20",
    Selected: "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
    Rejected: "bg-rose-500/15 text-rose-300 border-rose-400/20",
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_34%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-cyan-300 uppercase tracking-[0.35em] text-xs mb-3">HR Dashboard</p>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Welcome{authUser?.name ? `, ${authUser.name}` : ""}</h1>
            <p className="text-slate-300 max-w-2xl">
              Review every candidate application, open the full details, and mark applicants as selected or rejected.
            </p>
          </div>
          <button
            type="button"
            onClick={loadApplications}
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            Refresh applications
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <p className="text-sm text-slate-400">Total</p>
            <p className="mt-2 text-3xl font-bold">{counts.total}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <p className="text-sm text-slate-400">Pending</p>
            <p className="mt-2 text-3xl font-bold text-amber-300">{counts.pending}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <p className="text-sm text-slate-400">Selected</p>
            <p className="mt-2 text-3xl font-bold text-emerald-300">{counts.selected}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <p className="text-sm text-slate-400">Rejected</p>
            <p className="mt-2 text-3xl font-bold text-rose-300">{counts.rejected}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 backdrop-blur p-4 sm:p-6 shadow-2xl shadow-black/20">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-semibold">Applications</h2>
              <p className="text-sm text-slate-400">Open a candidate record to view the full application.</p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              {applications.length} records
            </span>
          </div>

          {loading ? (
            <div className="grid gap-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-5 text-rose-200">
              {error}
            </div>
          ) : applications.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-slate-300">
              No applications found.
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((application) => (
                <div
                  key={application._id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold truncate">{application.fullName}</h3>
                        <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[application.status] || statusStyles.Pending}`}>
                          {application.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 truncate">{application.positionApplied}</p>
                      <p className="text-sm text-slate-400 truncate">{application.email}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/hr-dashboard/${application._id}`}
                        className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium hover:bg-white/10"
                      >
                        View Application
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HrDashboardPage;