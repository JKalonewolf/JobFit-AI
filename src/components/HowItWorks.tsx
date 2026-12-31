import { BriefcaseIcon, FileTextIcon, SparkIcon } from "./Icons";

const steps = [
  {
    number: "01",
    title: "Paste your resume",
    description:
      "Include your degree, internships, academic projects, coursework, and technical or soft skills.",
    icon: FileTextIcon,
  },
  {
    number: "02",
    title: "Add the job description",
    description:
      "Paste the complete posting from LinkedIn, Naukri, Internshala, or a company career page.",
    icon: BriefcaseIcon,
  },
  {
    number: "03",
    title: "Review your readiness plan",
    description:
      "See how your experience aligns, what evidence is missing, how to refine your resume, and what to prepare for interviews.",
    icon: SparkIcon,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-b border-slate-200/80 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl"
          >
            Three straightforward steps before you apply
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Designed for quick, honest preparation so you can focus your effort
            where it matters most.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.number}
                className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-colors hover:border-indigo-200 hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-wider text-slate-400">
                    STEP {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-navy-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
