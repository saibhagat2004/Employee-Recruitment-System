import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

const getFileKind = (url = "") => {
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.endsWith(".pdf") || lowerUrl.includes(".pdf?")) return "pdf";
  if (/\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(lowerUrl)) return "image";
  return "link";
};

const DocumentPreview = ({ label, url }) => {
  if (!url) {
    return null;
  }

  const kind = getFileKind(url);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="text-xs text-slate-500 break-all">{url}</p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
        >
          Open
        </a>
      </div>

      {kind === "pdf" ? (
        <iframe title={label} src={url} className="h-[420px] w-full rounded-xl bg-slate-900" />
      ) : kind === "image" ? (
        <img src={url} alt={label} className="max-h-[420px] w-full rounded-xl object-contain bg-slate-900" />
      ) : (
        <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/60 p-4 text-sm text-slate-300">
          Preview unavailable. Use Open to view the file.
        </div>
      )}
    </div>
  );
};

const HrApplicationDetailsPage = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const loadApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`/api/applications/${applicationId}`, { credentials: "include" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load application");
      }

      setApplication(data.application || null);
    } catch (loadError) {
      setError(loadError.message);
      setApplication(null);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const statusStyles = useMemo(
    () => ({
      Pending: "bg-amber-500/15 text-amber-300 border-amber-400/20",
      Selected: "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
      Rejected: "bg-rose-500/15 text-rose-300 border-rose-400/20",
    }),
    []
  );

  const updateApplicationStatus = async (action) => {
    try {
      setActionLoading(true);
      const res = await fetch(`/api/applications/${applicationId}/${action}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Failed to ${action} application`);
      }

      if (data.selectionEmailError) {
        toast.error(data.selectionEmailError);
      } else {
        toast.success(`Application ${action === "accept" ? "selected" : "rejected"} successfully`);
      }

      setApplication(data.application || null);
      if (action === "reject") {
        navigate("/hr-dashboard");
      }
    } catch (updateError) {
      toast.error(updateError.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_34%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="h-96 rounded-3xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_34%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-4">
          <Link
            to="/hr-dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            <span aria-hidden="true">←</span>
            Back to Dashboard
          </Link>
          <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-5 text-rose-200">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (!application) {
    return null;
  }

  const documentCards = [
    { label: "Resume", url: application.resumeUrl },
    { label: "Photo", url: application.photoUrl },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_34%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Link
            to="/hr-dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            <span aria-hidden="true">←</span>
            Back to Dashboard
          </Link>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="mt-3 text-cyan-300 uppercase tracking-[0.35em] text-xs">Application Details</p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold">{application.fullName}</h1>
            <p className="mt-2 text-slate-300">{application.positionApplied}</p>
          </div>
          <span className={`inline-flex items-center justify-center rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[application.status] || statusStyles.Pending}`}>
            {application.status}
          </span>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr] items-start">
          <div className="space-y-6">
            <section className="rounded-3xl border border-white/10 bg-slate-950/60 backdrop-blur p-4 sm:p-6 shadow-2xl shadow-black/20">
              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-slate-400">Email</p>
                  <p className="mt-1 break-all text-slate-100">{application.email}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-slate-400">Phone</p>
                  <p className="mt-1 text-slate-100">{application.phone}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-slate-400">Blood Group</p>
                  <p className="mt-1 text-slate-100">{application.bloodGroup || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-slate-400">Applied On</p>
                  <p className="mt-1 text-slate-100">{application.createdAt ? new Date(application.createdAt).toLocaleString() : "N/A"}</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-400 mb-2">Address</p>
                <p className="text-sm text-slate-100">
                  {application.address?.residentialAddress || "N/A"}
                  {application.address?.city ? `, ${application.address.city}` : ""}
                  {application.address?.state ? `, ${application.address.state}` : ""}
                  {application.address?.pincode ? ` - ${application.address.pincode}` : ""}
                </p>
              </div>

              {application.hrNotes ? (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-400 mb-2">HR Notes</p>
                  <p className="text-sm text-slate-100 whitespace-pre-wrap">{application.hrNotes}</p>
                </div>
              ) : null}
            </section>

            <section className="rounded-3xl border border-white/10 bg-slate-950/60 backdrop-blur p-4 sm:p-6 shadow-2xl shadow-black/20">
              <h2 className="text-xl font-semibold mb-4">Education</h2>
              <div className="space-y-3">
                {Array.isArray(application.education) && application.education.length > 0 ? application.education.map((educationItem, index) => (
                  <div key={`${application._id}-education-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
                    <p className="font-medium text-white">{educationItem.qualificationType || "Qualification"}</p>
                    <p className="text-slate-300">{educationItem.instituteName || "Institute not provided"}</p>
                    <p className="text-slate-400 mt-1">{educationItem.boardUniversity || ""}</p>
                    <p className="text-slate-400 mt-1">{educationItem.percentageCGPA || "N/A"}</p>
                    {educationItem.marksheetUrl ? (
                      <div className="mt-3">
                        <a href={educationItem.marksheetUrl} target="_blank" rel="noreferrer" className="text-cyan-300 hover:text-cyan-200 text-sm">
                          Open Marksheet
                        </a>
                      </div>
                    ) : null}
                  </div>
                )) : (
                  <p className="text-sm text-slate-400">No education records found.</p>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-slate-950/60 backdrop-blur p-4 sm:p-6 shadow-2xl shadow-black/20">
              <h2 className="text-xl font-semibold mb-4">Family Background</h2>
              <div className="space-y-3">
                {Array.isArray(application.familyBackground) && application.familyBackground.length > 0 ? application.familyBackground.map((familyItem, index) => (
                  <div key={`${application._id}-family-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
                    <p className="font-medium text-white">{familyItem.name || "Name"}</p>
                    <p className="text-slate-300">{familyItem.relation || "Relation not provided"}</p>
                    <p className="text-slate-400 mt-1">{familyItem.occupation || "Occupation not provided"}</p>
                    <p className="text-slate-400 mt-1">{familyItem.contactNumber || "Contact not provided"}</p>
                  </div>
                )) : (
                  <p className="text-sm text-slate-400">No family background records found.</p>
                )}
              </div>
            </section>
          </div>

          <div className="space-y-6 sticky top-6">
            <section className="rounded-3xl border border-white/10 bg-slate-950/60 backdrop-blur p-4 sm:p-6 shadow-2xl shadow-black/20">
              <h2 className="text-xl font-semibold mb-4">Decision</h2>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => updateApplicationStatus("accept")}
                  disabled={actionLoading || application.status === "Selected"}
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Accept and Email Candidate
                </button>
                <button
                  type="button"
                  onClick={() => updateApplicationStatus("reject")}
                  disabled={actionLoading || application.status === "Rejected" || application.status === "Selected"}
                  className="inline-flex items-center justify-center rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reject Application
                </button>
              </div>
            </section>

            <section className="space-y-4">
              {documentCards.map((document) => (
                <DocumentPreview key={document.label} label={document.label} url={document.url} />
              ))}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HrApplicationDetailsPage;