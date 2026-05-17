import { Link, Outlet } from "react-router-dom";

const AuthLayout = (): JSX.Element => {
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white/70 shadow-panel backdrop-blur dark:bg-slate-900/70">
        <div className="grid min-h-[640px] md:grid-cols-2">
          <div className="hidden flex-col justify-between bg-slate-900 p-10 text-white md:flex">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Smart Leads</p>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight">
                Convert pipeline chaos into a focused revenue flow.
              </h1>
            </div>
            <p className="text-sm text-slate-300">
              Role-aware lead workflows, deep filters, and fast actions for modern sales teams.
            </p>
          </div>
          <div className="p-6 md:p-10">
            <Outlet />
            <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Back to dashboard?{" "}
              <Link to="/dashboard" className="font-semibold text-cyan-600">
                Open app
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
