import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Copy, Printer, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function Certificates() {
  const [certs, setCerts] = useState([]);
  const [eligibleEnrollments, setEligibleEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [issuingId, setIssuingId] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [certRes, enrollRes] = await Promise.all([
        api.get('/certificates/my'),
        api.get('/enrollments/my'),
      ]);

      const issuedCerts = certRes.data?.data || [];
      const enrollments = enrollRes.data?.data || [];

      const issuedEnrollmentIds = new Set(
        issuedCerts.map((c) => String(c.enrollmentId))
      );

      const completedWithoutCert = enrollments.filter((e) => {
        const isDone =
          Number(e.progressPercent ?? 0) === 100 || Boolean(e.completedAt);
        return isDone && !issuedEnrollmentIds.has(String(e._id));
      });

      setCerts(issuedCerts);
      setEligibleEnrollments(completedWithoutCert);
    } catch (err) {
      setError(
        err.response?.data?.error?.message || 'Failed to load certificates'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleIssue = async (enrollmentId) => {
    setIssuingId(enrollmentId);
    setError('');
    try {
      await api.post(`/certificates/issue/${enrollmentId}`);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.error?.message || 'Could not issue certificate'
      );
    } finally {
      setIssuingId(null);
    }
  };

  const handleCopyVerifyLink = async (code) => {
    const verifyUrl = `${window.location.origin}/verify/${code}`;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      setError('Could not copy verification link');
    }
  };

  return (
    <DashboardLayout title="Certificates">
      <div className="space-y-6">
        {error && (
          <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
            {error}
          </p>
        )}

        {eligibleEnrollments.length > 0 && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
            <h3 className="text-base font-semibold text-emerald-300">
              Ready to Claim
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Aapne in courses ka 100% progress complete kar liya hai:
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {eligibleEnrollments.map((enr) => (
                <div
                  key={enr._id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div>
                    <p className="font-medium text-white">
                      {enr.courseId?.title || 'Course'}
                    </p>
                    <p className="text-xs text-emerald-400">100% Completed</p>
                  </div>
                  <button
                    type="button"
                    disabled={issuingId === enr._id}
                    onClick={() => handleIssue(enr._id)}
                    className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-60"
                  >
                    {issuingId === enr._id ? 'Generating...' : 'Generate'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-slate-400">Loading certificates...</p>
        ) : certs.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <Award className="mx-auto h-10 w-10 text-slate-500" />
            <p className="mt-3 text-slate-300">No certificates issued yet.</p>
            <p className="mt-1 text-sm text-slate-500">
              Kisi course ke saare lessons complete karke yahan certificate generate karo.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {certs.map((cert) => (
              <div
                key={cert._id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified Certificate
                    </span>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      {cert.courseTitle}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Issued to <span className="text-slate-200">{cert.studentName}</span>
                    </p>
                  </div>
                  <Award className="h-8 w-8 shrink-0 text-indigo-400" />
                </div>

                <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Code</span>
                    <span className="font-mono text-indigo-300">
                      {cert.certificateCode}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span>Issued On</span>
                    <span className="text-slate-300">
                      {new Date(cert.issuedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => handleCopyVerifyLink(cert.certificateCode)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-700"
                  >
                    <Copy className="h-4 w-4" />
                    {copiedCode === cert.certificateCode
                      ? 'Copied Link'
                      : 'Copy Verify Link'}
                  </button>

                  <a
                    href={`/verify/${cert.certificateCode}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-sm text-indigo-300 hover:bg-indigo-500/20"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Verify Page
                  </a>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
                  >
                    <Printer className="h-4 w-4" />
                    Print
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}