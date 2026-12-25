import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, XCircle } from 'lucide-react';
import api from '../services/api';

export default function VerifyCertificate() {
  const { code } = useParams();
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/certificates/verify/${encodeURIComponent(code || '')}`);
        setCert(res.data?.data || null);
      } catch (err) {
        setCert(null);
        setError(
          err.response?.data?.error?.message || 'Certificate could not be verified'
        );
      } finally {
        setLoading(false);
      }
    };

    if (code) verify();
  }, [code]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-8">
        {loading ? (
          <p className="text-center text-slate-400">Verifying certificate...</p>
        ) : cert ? (
          <div className="space-y-5 text-center">
            <ShieldCheck className="mx-auto h-14 w-14 text-emerald-400" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Authentic Certificate
              </p>
              <h1 className="mt-2 text-2xl font-bold">{cert.courseTitle}</h1>
              <p className="mt-1 text-slate-300">
                Awarded to <span className="font-semibold">{cert.studentName}</span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-left text-sm">
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Certificate ID</span>
                <span className="font-mono text-indigo-300">
                  {cert.certificateCode}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Workspace / Tenant</span>
                <span className="text-slate-200">{cert.tenantId}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Issued Date</span>
                <span className="text-slate-200">
                  {new Date(cert.issuedAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <Link
              to="/login"
              className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
            >
              Go to LMS Login
            </Link>
          </div>
        ) : (
          <div className="space-y-4 text-center">
            <XCircle className="mx-auto h-14 w-14 text-rose-400" />
            <h1 className="text-xl font-bold">Verification Failed</h1>
            <p className="text-sm text-slate-400">{error}</p>
            <Link
              to="/login"
              className="inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
            >
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}