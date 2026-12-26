import { Link, useLocation } from 'react-router-dom';

export function NotFoundPage() {
  const location = useLocation();
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
      <p className="font-mono-num text-xs font-semibold text-[#B84A27]">HTTP 404 · ROUTE NOT FOUND</p>
      <h1 className="font-display text-4xl font-semibold text-[#141B29]">Page not found</h1>
      <p className="text-sm text-[#4B5565]">
        No view matches <span className="font-mono-num text-[#141B29]">{location.pathname}</span>. Choose a valid StitchPath route below.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link to="/" className="stitch-btn-primary px-4 py-2 rounded-md text-sm font-semibold">
          Go Home
        </Link>
        <Link to="/app" className="stitch-btn-secondary px-4 py-2 rounded-md text-sm font-semibold">
          Open Workbench
        </Link>
        <Link to="/features" className="stitch-btn-secondary px-4 py-2 rounded-md text-sm font-semibold">
          F1-F10 Matrix
        </Link>
      </div>
    </div>
  );
}
