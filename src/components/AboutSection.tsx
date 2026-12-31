import { CheckCircleIcon, ShieldIcon } from "./Icons";

const principles = [
  {
    title: "Built for early-career realities",
    description:
      "Campus placements, internships, and off-campus fresher roles rely heavily on academic projects and fundamentals rather than years of full-time history.",
  },
  {
    title: "Honest evidence over guesswork",
    description:
      "JobFit AI is designed to highlight what your resume actually demonstrates and clearly flag what is missing or weakly evidenced.",
  },
  {
    title: "Focused preparation plans",
    description:
      "Instead of generic advice, future analyses will tie resume improvements and interview questions directly to the target job description.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-slate-200/80 bg-slate-50/70 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
              About JobFit AI
            </p>
            <h2
              id="about-heading"
              className="mt-2 text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl"
            >
              Practical job readiness for fresh graduates
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Applying to dozens of roles with the same resume rarely works.
              JobFit AI helps Indian fresh graduates and early-career job
              seekers decode what an employer is looking for before sending an
              application or walking into an interview.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700">
              <ShieldIcon className="h-4 w-4 shrink-0 text-indigo-600" />
              Server-side Gemini integration with deterministic fallback
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:col-span-7">
            {principles.map((item) => (
              <div
                key={item.title}
                className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-semibold text-navy-900 sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
