import { BrandMark } from "./Icons";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#home"
              className="inline-flex items-center gap-2.5 text-navy-900"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
                <BrandMark className="h-4 w-4" />
              </span>
              <span className="text-base font-semibold tracking-tight">
                JobFit <span className="text-indigo-600">AI</span>
              </span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
              Turn a job description into a personalised job-readiness plan.
              Built for Indian fresh graduates and early-career job seekers.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-wide text-navy-900 uppercase">
              Privacy notice
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Resume and job description text are processed strictly in memory
              and never saved, logged, or tracked with analytics. When Gemini AI
              is configured, requests disable interaction storage. Avoid pasting
              sensitive personal IDs or confidential documents.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wide text-navy-900 uppercase">
              Analysis disclaimer
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Uses server-side Gemini AI when configured, with automatic
              deterministic fallback. Scores are indicative only — not an
              official ATS score or hiring probability estimate.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} JobFit AI. All analysis indicative only.</p>
          <div className="flex items-center gap-5">
            <a href="#home" className="transition-colors hover:text-navy-900">
              Home
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-navy-900"
            >
              How it works
            </a>
            <a href="#about" className="transition-colors hover:text-navy-900">
              About
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
