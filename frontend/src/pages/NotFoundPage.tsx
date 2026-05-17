import { Link } from "react-router-dom";

const NotFoundPage = (): JSX.Element => {
  return (
    <div className="grid min-h-screen place-items-center p-4 text-center">
      <div>
        <h1 className="text-6xl font-extrabold">404</h1>
        <p className="mt-3 text-slate-500">Page not found.</p>
        <Link
          to="/dashboard"
          className="mt-5 inline-block rounded-xl border border-slate-300 px-4 py-2 text-sm"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
