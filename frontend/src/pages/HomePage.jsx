


import React from "react";
import { Link } from "react-router-dom";

const HomePage = ({ authUser }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <section className="min-h-screen flex items-center justify-center px-6 py-16 text-center">
        <div className="max-w-5xl w-full space-y-10">
          <div className="flex flex-col items-center">
            <p className="text-blue-400 uppercase tracking-[0.3em] text-sm mb-4">Astera Systems</p>
            <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6 max-w-3xl mx-auto">
              Build the future of hiring with a team that moves fast.
            </h1>
            <p className="text-lg text-slate-300 mb-6 max-w-2xl mx-auto">
              Astera Systems is a modern recruitment technology company that helps organizations find,
              evaluate, and hire the right talent with less friction and more confidence.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 max-w-4xl mx-auto">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <h2 className="font-semibold mb-2">What we do</h2>
              <p className="text-sm text-slate-300">We design hiring workflows, applicant tools, and HR dashboards.</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <h2 className="font-semibold mb-2">Why join us</h2>
              <p className="text-sm text-slate-300">Work on meaningful products that impact recruiters and job seekers every day.</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <h2 className="font-semibold mb-2">Who fits</h2>
              <p className="text-sm text-slate-300">Developers, designers, HR teams, and operators who value ownership and growth.</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 items-center">
            <Link
              to="/apply"
              className="inline-flex items-center justify-center rounded-lg bg-blue-500 px-6 py-3 font-semibold text-white hover:bg-blue-600"
            >
              Apply Now
            </Link>
            <Link
              to="/track-application"
              className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/10"
            >
              Track Application
            </Link>
            {authUser ? (
              <span className="text-sm text-slate-400">Signed in as {authUser.name || authUser.fullName}</span>
            ) : (
              <span className="text-sm text-slate-400">HR and admin users can login from the top-right.</span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
