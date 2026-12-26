import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { FEATURE_CLAIMS } from '../data/features';

export function FeaturesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E2DDD3] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
          Feature Verification Matrix (F1-F10)
        </h1>
        <p className="text-sm sm:text-base text-[#4B5565] mt-2 max-w-2xl">
          Every capability below is accessible logged-out in under 20 seconds using Synthetic Demo Data. Click any action link to run it directly.
        </p>
      </div>

      <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-[#FAF8F4] border-b border-[#E2DDD3] text-xs text-[#4B5565]">
              <tr>
                <th className="py-3.5 px-4 font-semibold">ID</th>
                <th className="py-3.5 px-4 font-semibold">Capability</th>
                <th className="py-3.5 px-4 font-semibold">Do</th>
                <th className="py-3.5 px-4 font-semibold">See</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD3]">
              {FEATURE_CLAIMS.map((f) => (
                <tr key={f.id} className="align-top">
                  <td className="py-4 px-4 font-mono-num font-semibold text-xs text-[#141B29]">{f.id}</td>
                  <td className="py-4 px-4">
                    <p className="font-semibold text-[#141B29]">{f.title}</p>
                    <p className="font-mono-num text-[11px] text-[#64748B] mt-0.5">{f.where}</p>
                  </td>
                  <td className="py-4 px-4 text-xs text-[#4B5565] max-w-xs leading-relaxed">{f.doText}</td>
                  <td className="py-4 px-4 text-xs text-[#141B29] max-w-xs leading-relaxed">{f.seeText}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${
                        f.status === 'Built'
                          ? 'bg-[#ECFDF5] text-[#1F6E52]'
                          : 'bg-[#FEF2F2] text-[#B91C1C]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {f.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <Link
                      to={f.to}
                      className="stitch-btn-secondary px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      Run / Open {f.id}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
