import { ArrowRightIcon, CheckCircleIcon } from "./Icons";

const highlights = [
  "Clear skill-gap mapping",
  "Evidence-based resume tips",
  "Role-specific interview prep",
];

export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/60 via-white to-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50 px-3.5 py-1 text-xs font-medium text-indigo-700 sm:text-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
            Built for Indian fresh graduates &amp; early-career job seekers
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-navy-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
            Understand the job.{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-700 bg-clip-text text-transparent">
              Improve your application.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            JobFit AI turns any job description into a personalised job-readiness
            plan — helping you spot matching skills, strengthen weak evidence in
            your resume, and prepare for campus or off-campus interviews with
            clarity.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <a
              href="#workspace"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 sm:w-auto sm:text-base"
            >
              Analyse my job fit
              <ArrowRightIcon className="h-4 w-4" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-navy-900 transition-colors hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 sm:w-auto sm:text-base"
            >
              How it works
            </a>
          </div>

          <ul
            aria-label="Key capabilities"
            className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-slate-600"
          >
            {highlights.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
