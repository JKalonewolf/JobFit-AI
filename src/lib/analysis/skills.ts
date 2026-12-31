import type { SkillDefinition } from "./types";

export const SKILL_TAXONOMY: readonly SkillDefinition[] = [
  // Programming Languages
  {
    id: "javascript",
    label: "JavaScript",
    category: "programming",
    aliases: ["javascript", "es6", "es6+", "ecmascript"],
    interviewPrompt:
      "Explain closures, promises, and async/await in JavaScript using an example from a project you have worked on.",
  },
  {
    id: "typescript",
    label: "TypeScript",
    category: "programming",
    aliases: ["typescript"],
    interviewPrompt:
      "How does static typing in TypeScript reduce runtime bugs compared with plain JavaScript?",
  },
  {
    id: "python",
    label: "Python",
    category: "programming",
    aliases: ["python"],
    interviewPrompt:
      "Describe a problem you solved in Python and explain why you chose specific data structures such as lists, sets, or dictionaries.",
  },
  {
    id: "java",
    label: "Java",
    category: "programming",
    aliases: ["core java", "java"],
    patterns: [/(?<![a-z0-9+#])core\s+java(?![a-z0-9+#])/i, /(?<![a-z0-9+#])java(?!script)(?![a-z0-9+#])/i],
    interviewPrompt:
      "Explain the differences between abstract classes and interfaces in Java, and when you would use each.",
  },
  {
    id: "c",
    label: "C",
    category: "programming",
    aliases: ["c programming", "c language", "ansi c"],
    patterns: [
      /(?<![a-z0-9+#])c\s+(?:programming|language)(?![a-z0-9+#])/i,
      /(?<![a-z0-9+#])c\/c\+\+(?![a-z0-9+#])/i,
      /(?:,\s*|\(\s*)C(?=\s*[,)/])/,
    ],
    interviewPrompt:
      "How does memory management (stack vs heap and pointers) work in C, and what common bugs should you watch out for?",
  },
  {
    id: "cpp",
    label: "C++",
    category: "programming",
    aliases: ["c++", "cpp"],
    interviewPrompt:
      "Explain how OOP principles and the Standard Template Library (STL) help you write clean, efficient C++ code.",
  },
  {
    id: "csharp",
    label: "C#",
    category: "programming",
    aliases: ["c#", "csharp", "c sharp"],
    interviewPrompt:
      "What are the key features of C# and .NET that support building maintainable backend or desktop applications?",
  },
  {
    id: "go",
    label: "Go",
    category: "programming",
    aliases: ["golang", "go programming", "go language"],
    patterns: [
      /(?<![a-z0-9+#])golang(?![a-z0-9+#])/i,
      /(?<![a-z0-9+#])go\s+(?:programming|language)(?![a-z0-9+#])/i,
      /(?:,\s*|\(\s*|\busing\s+|\bin\s+)Go(?=\s*[,)/.]|$)/,
    ],
    interviewPrompt:
      "How do goroutines and channels support concurrency in Go compared with traditional OS threads?",
  },
  {
    id: "rust",
    label: "Rust",
    category: "programming",
    aliases: ["rust", "rustlang"],
    interviewPrompt:
      "Explain Rust's ownership and borrowing rules and how they prevent memory safety issues at compile time.",
  },
  {
    id: "kotlin",
    label: "Kotlin",
    category: "programming",
    aliases: ["kotlin"],
    interviewPrompt:
      "How does Kotlin handle null safety, and why is it widely preferred for modern Android development?",
  },
  {
    id: "swift",
    label: "Swift",
    category: "programming",
    aliases: ["swift", "swiftui"],
    interviewPrompt:
      "How do optionals and value types (structs vs classes) help prevent crashes in Swift applications?",
  },
  {
    id: "php",
    label: "PHP",
    category: "programming",
    aliases: ["php", "laravel"],
    interviewPrompt:
      "How would you securely handle user input, authentication, and database queries in a PHP web application?",
  },
  {
    id: "ruby",
    label: "Ruby",
    category: "programming",
    aliases: ["ruby", "ruby on rails", "rails"],
    interviewPrompt:
      "Explain the MVC pattern in Ruby on Rails and how conventions speed up application development.",
  },
  {
    id: "r",
    label: "R",
    category: "programming",
    aliases: ["r programming", "r language", "rstudio"],
    patterns: [
      /(?<![a-z0-9+#])r\s+(?:programming|language)(?![a-z0-9+#])/i,
      /(?<![a-z0-9+#])rstudio(?![a-z0-9+#])/i,
      /(?:,\s*|\(\s*)R(?=\s*[,)/])/,
    ],
    interviewPrompt:
      "Which packages or workflows would you use in R to clean a dataset and summarise key findings?",
  },
  {
    id: "sql",
    label: "SQL",
    category: "programming",
    aliases: ["sql", "t-sql", "pl/sql"],
    patterns: [
      /(?<![a-z0-9+#])sql(?![a-z0-9+#])/i,
      /(?<![a-z0-9+#])(?:t-sql|pl\/sql)(?![a-z0-9+#])/i,
    ],
    interviewPrompt:
      "Explain the difference between INNER JOIN, LEFT JOIN, and GROUP BY with HAVING using a practical table example.",
  },
  {
    id: "nosql",
    label: "NoSQL",
    category: "programming",
    aliases: ["nosql", "no-sql"],
    interviewPrompt:
      "When would you choose a NoSQL database over a relational SQL database, and what trade-offs are involved?",
  },
  {
    id: "html",
    label: "HTML",
    category: "programming",
    aliases: ["html", "html5"],
    interviewPrompt:
      "Why does semantic HTML matter for accessibility, maintainability, and search engine visibility?",
  },
  {
    id: "css",
    label: "CSS",
    category: "programming",
    aliases: ["css", "css3", "sass", "scss"],
    patterns: [
      /(?<!tailwind\s)(?<![a-z0-9+#])css3?(?![a-z0-9+#])/i,
      /(?<![a-z0-9+#])(?:sass|scss)(?![a-z0-9+#])/i,
    ],
    interviewPrompt:
      "When would you choose CSS Flexbox versus CSS Grid to build a responsive layout?",
  },

  // Web & Mobile
  {
    id: "react",
    label: "React",
    category: "web-mobile",
    aliases: ["react.js", "reactjs", "react"],
    patterns: [
      /(?<![a-z0-9+#])react(?:\.js|js)?(?!\s+native)(?![a-z0-9+#])/i,
    ],
    interviewPrompt:
      "Explain React component state, props, and how you decide when to lift state up or use effects.",
  },
  {
    id: "nextjs",
    label: "Next.js",
    category: "web-mobile",
    aliases: ["next.js", "nextjs"],
    interviewPrompt:
      "What is the difference between Server Components and Client Components in Next.js App Router?",
  },
  {
    id: "angular",
    label: "Angular",
    category: "web-mobile",
    aliases: ["angular", "angularjs"],
    interviewPrompt:
      "How do dependency injection and services help structure medium-to-large Angular applications?",
  },
  {
    id: "vue",
    label: "Vue.js",
    category: "web-mobile",
    aliases: ["vue.js", "vuejs", "vue"],
    interviewPrompt:
      "Explain how reactivity works in Vue.js and the difference between computed properties and watchers.",
  },
  {
    id: "nodejs",
    label: "Node.js",
    category: "web-mobile",
    aliases: ["node.js", "nodejs", "node js"],
    interviewPrompt:
      "How does the Node.js event loop handle asynchronous I/O without blocking concurrent requests?",
  },
  {
    id: "express",
    label: "Express.js",
    category: "web-mobile",
    aliases: ["express.js", "expressjs", "express"],
    patterns: [/(?<![a-z0-9+#])express(?:\.js|js)?(?![a-z0-9+#])/i],
    interviewPrompt:
      "How do middleware functions work in Express.js, and how would you implement centralized error handling?",
  },
  {
    id: "django",
    label: "Django",
    category: "web-mobile",
    aliases: ["django"],
    interviewPrompt:
      "Walk through how a request flows through Django's URLs, views, models, and serializers or templates.",
  },
  {
    id: "flask",
    label: "Flask",
    category: "web-mobile",
    aliases: ["flask"],
    interviewPrompt:
      "How would you structure a Flask API project with blueprints, input validation, and environment configuration?",
  },
  {
    id: "fastapi",
    label: "FastAPI",
    category: "web-mobile",
    aliases: ["fastapi"],
    interviewPrompt:
      "How does FastAPI use type hints and Pydantic models to validate requests and document endpoints?",
  },
  {
    id: "spring-boot",
    label: "Spring Boot",
    category: "web-mobile",
    aliases: ["spring boot", "springboot", "spring framework"],
    interviewPrompt:
      "Explain dependency injection in Spring Boot and how you would build and test a REST controller.",
  },
  {
    id: "tailwind",
    label: "Tailwind CSS",
    category: "web-mobile",
    aliases: ["tailwind css", "tailwindcss", "tailwind"],
    interviewPrompt:
      "How do you keep utility-first Tailwind CSS components readable, reusable, and responsive across breakpoints?",
  },
  {
    id: "bootstrap",
    label: "Bootstrap",
    category: "web-mobile",
    aliases: ["bootstrap"],
    interviewPrompt:
      "How does Bootstrap's responsive grid system help you adapt pages from mobile screens to desktop displays?",
  },
  {
    id: "rest-api",
    label: "REST API",
    category: "web-mobile",
    aliases: ["rest api", "rest apis", "restful api", "restful apis", "restful services", "restful"],
    interviewPrompt:
      "What makes an API RESTful, and which HTTP status codes and methods would you use for CRUD operations?",
  },
  {
    id: "graphql",
    label: "GraphQL",
    category: "web-mobile",
    aliases: ["graphql"],
    interviewPrompt:
      "Compare GraphQL and REST APIs in terms of over-fetching, caching, and schema evolution.",
  },
  {
    id: "flutter",
    label: "Flutter",
    category: "web-mobile",
    aliases: ["flutter", "dart"],
    interviewPrompt:
      "Explain the difference between StatelessWidget and StatefulWidget in Flutter and how you manage UI state.",
  },
  {
    id: "react-native",
    label: "React Native",
    category: "web-mobile",
    aliases: ["react native"],
    interviewPrompt:
      "What key differences should you consider when building mobile UIs with React Native compared with web React?",
  },

  // Data, Databases & Analytics
  {
    id: "pandas",
    label: "Pandas",
    category: "data",
    aliases: ["pandas"],
    interviewPrompt:
      "How would you handle missing values, duplicates, and groupby aggregations using Pandas DataFrames?",
  },
  {
    id: "numpy",
    label: "NumPy",
    category: "data",
    aliases: ["numpy"],
    interviewPrompt:
      "Why are vectorized NumPy operations significantly faster than standard Python loops for numerical tasks?",
  },
  {
    id: "scikit-learn",
    label: "Scikit-learn",
    category: "data",
    aliases: ["scikit-learn", "sklearn", "scikit learn"],
    interviewPrompt:
      "Walk through a Scikit-learn pipeline from train-test split and preprocessing to model evaluation.",
  },
  {
    id: "tensorflow",
    label: "TensorFlow",
    category: "data",
    aliases: ["tensorflow", "keras"],
    interviewPrompt:
      "How do you prevent overfitting when training a neural network in TensorFlow or Keras?",
  },
  {
    id: "pytorch",
    label: "PyTorch",
    category: "data",
    aliases: ["pytorch"],
    interviewPrompt:
      "Explain the role of the training loop, loss function, backpropagation, and optimizer step in PyTorch.",
  },
  {
    id: "machine-learning",
    label: "Machine Learning",
    category: "data",
    aliases: ["machine learning", "ml"],
    interviewPrompt:
      "How do you evaluate a classification model beyond raw accuracy (for example, precision, recall, and F1 score)?",
  },
  {
    id: "data-analysis",
    label: "Data Analysis",
    category: "data",
    aliases: ["data analysis", "data analytics", "exploratory data analysis", "eda"],
    interviewPrompt:
      "Describe your step-by-step approach when exploring an unfamiliar dataset to answer a business question.",
  },
  {
    id: "data-visualization",
    label: "Data Visualization",
    category: "data",
    aliases: ["data visualization", "data visualisation", "matplotlib", "seaborn"],
    interviewPrompt:
      "How do you choose the right chart type to communicate trends or comparisons clearly to non-technical stakeholders?",
  },
  {
    id: "power-bi",
    label: "Power BI",
    category: "data",
    aliases: ["power bi", "powerbi", "dax"],
    interviewPrompt:
      "How do you design a clean Power BI dashboard with reliable data modeling and clear KPIs?",
  },
  {
    id: "tableau",
    label: "Tableau",
    category: "data",
    aliases: ["tableau"],
    interviewPrompt:
      "What is the difference between dimensions and measures in Tableau, and how do filters impact dashboard performance?",
  },
  {
    id: "excel",
    label: "Microsoft Excel",
    category: "data",
    aliases: ["microsoft excel", "ms excel", "excel", "pivot table", "pivot tables", "vlookup", "xlookup"],
    interviewPrompt:
      "Which Excel features (such as PivotTables, lookup formulas, or conditional formatting) do you rely on most to analyse data?",
  },
  {
    id: "statistics",
    label: "Statistics",
    category: "data",
    aliases: ["statistics", "statistical analysis", "probability", "hypothesis testing"],
    interviewPrompt:
      "Explain mean vs median, standard deviation, and what a p-value tells you in a basic hypothesis test.",
  },
  {
    id: "postgresql",
    label: "PostgreSQL",
    category: "data",
    aliases: ["postgresql", "postgres"],
    interviewPrompt:
      "How do indexes work in PostgreSQL, and when might adding an index slow down write performance?",
  },
  {
    id: "mysql",
    label: "MySQL",
    category: "data",
    aliases: ["mysql"],
    interviewPrompt:
      "How would you normalise a database schema in MySQL and investigate a slow-running query?",
  },
  {
    id: "mongodb",
    label: "MongoDB",
    category: "data",
    aliases: ["mongodb", "mongo"],
    interviewPrompt:
      "In MongoDB, when should you embed related data inside a document versus referencing another collection?",
  },
  {
    id: "redis",
    label: "Redis",
    category: "data",
    aliases: ["redis"],
    interviewPrompt:
      "Give an example of how Redis caching can improve application latency and what cache invalidation issues to avoid.",
  },

  // Cloud & DevOps
  {
    id: "aws",
    label: "AWS",
    category: "cloud-devops",
    aliases: ["aws", "amazon web services", "ec2", "s3", "aws lambda"],
    interviewPrompt:
      "Describe the roles of core AWS services such as EC2, S3, and IAM in deploying a simple web application.",
  },
  {
    id: "azure",
    label: "Azure",
    category: "cloud-devops",
    aliases: ["azure", "microsoft azure"],
    interviewPrompt:
      "How would you host a web application and relational database on Microsoft Azure with basic access controls?",
  },
  {
    id: "gcp",
    label: "Google Cloud",
    category: "cloud-devops",
    aliases: ["google cloud", "gcp", "google cloud platform"],
    interviewPrompt:
      "Which Google Cloud services would you choose for deploying a containerized service and managing application secrets?",
  },
  {
    id: "docker",
    label: "Docker",
    category: "cloud-devops",
    aliases: ["docker", "containerization", "containerisation", "dockerfile"],
    interviewPrompt:
      "What problem does Docker solve across development and production environments, and what is the difference between an image and a container?",
  },
  {
    id: "kubernetes",
    label: "Kubernetes",
    category: "cloud-devops",
    aliases: ["kubernetes", "k8s"],
    interviewPrompt:
      "Explain the basic roles of Pods, Deployments, and Services in Kubernetes.",
  },
  {
    id: "cicd",
    label: "CI/CD",
    category: "cloud-devops",
    aliases: ["ci/cd", "cicd", "continuous integration", "continuous delivery", "github actions", "jenkins"],
    interviewPrompt:
      "What automated checks should run inside a CI/CD pipeline before changes are deployed to production?",
  },
  {
    id: "linux",
    label: "Linux",
    category: "cloud-devops",
    aliases: ["linux", "unix", "bash", "shell scripting"],
    interviewPrompt:
      "Which Linux commands would you use to inspect running processes, check disk usage, and read application logs?",
  },
  {
    id: "terraform",
    label: "Terraform",
    category: "cloud-devops",
    aliases: ["terraform", "infrastructure as code", "iac"],
    interviewPrompt:
      "Why is Infrastructure as Code with tools like Terraform useful compared with configuring cloud resources manually?",
  },

  // CS Fundamentals
  {
    id: "dsa",
    label: "Data Structures & Algorithms",
    category: "cs-fundamentals",
    aliases: ["data structures and algorithms", "data structures & algorithms", "data structures", "algorithms", "dsa"],
    interviewPrompt:
      "Explain time and space complexity (Big-O) using an algorithm or data structure you recently implemented.",
  },
  {
    id: "oop",
    label: "Object-Oriented Programming",
    category: "cs-fundamentals",
    aliases: ["object-oriented programming", "object oriented programming", "oop", "oops"],
    interviewPrompt:
      "Illustrate encapsulation, inheritance, polymorphism, and abstraction with a clean real-world design example.",
  },
  {
    id: "os",
    label: "Operating Systems",
    category: "cs-fundamentals",
    aliases: ["operating systems", "operating system"],
    interviewPrompt:
      "What is the difference between a process and a thread, and how do deadlocks occur?",
  },
  {
    id: "computer-networks",
    label: "Computer Networks",
    category: "cs-fundamentals",
    aliases: ["computer networks", "networking", "tcp/ip", "http/https"],
    interviewPrompt:
      "Walk through what happens at a networking level when you enter a URL in a browser and load a page over HTTPS.",
  },
  {
    id: "dbms",
    label: "DBMS",
    category: "cs-fundamentals",
    aliases: ["dbms", "database management", "relational database", "rdbms", "acid properties"],
    interviewPrompt:
      "Explain the ACID properties of database transactions and why they matter for reliable applications.",
  },
  {
    id: "system-design",
    label: "System Design",
    category: "cs-fundamentals",
    aliases: ["system design", "high-level design", "low-level design", "scalability"],
    interviewPrompt:
      "If you had to design a simple URL shortener or campus notice board API, what components and database tables would you start with?",
  },
  {
    id: "microservices",
    label: "Microservices",
    category: "cs-fundamentals",
    aliases: ["microservices", "microservice architecture"],
    interviewPrompt:
      "What advantages and operational challenges come with microservices compared with a modular monolith?",
  },
  {
    id: "agile",
    label: "Agile / Scrum",
    category: "cs-fundamentals",
    aliases: ["agile", "scrum", "kanban", "sprint planning"],
    interviewPrompt:
      "How do sprint planning, daily stand-ups, and retrospectives help a small team ship reliably?",
  },

  // Testing & QA
  {
    id: "unit-testing",
    label: "Unit Testing",
    category: "testing",
    aliases: ["unit testing", "unit tests", "automated testing", "integration testing", "test cases"],
    interviewPrompt:
      "What makes a unit test reliable and valuable, and how do you decide which edge cases to test first?",
  },
  {
    id: "jest",
    label: "Jest",
    category: "testing",
    aliases: ["jest"],
    interviewPrompt:
      "How do you test asynchronous functions and mock external dependencies in Jest?",
  },
  {
    id: "pytest",
    label: "Pytest",
    category: "testing",
    aliases: ["pytest"],
    interviewPrompt:
      "How do fixtures and parametrized tests in Pytest reduce duplication across a test suite?",
  },
  {
    id: "selenium",
    label: "Selenium",
    category: "testing",
    aliases: ["selenium"],
    interviewPrompt:
      "How do you locate dynamic elements reliably and avoid flaky tests when automating browsers with Selenium?",
  },
  {
    id: "cypress",
    label: "Cypress",
    category: "testing",
    aliases: ["cypress"],
    interviewPrompt:
      "How would you design an end-to-end Cypress test for a form submission and error state?",
  },
  {
    id: "playwright",
    label: "Playwright",
    category: "testing",
    aliases: ["playwright"],
    interviewPrompt:
      "How do Playwright's built-in auto-waiting and role-based locators improve end-to-end test stability?",
  },
  {
    id: "postman",
    label: "Postman",
    category: "testing",
    aliases: ["postman", "api testing"],
    interviewPrompt:
      "How would you use Postman to validate API status codes, response payloads, and edge-case inputs?",
  },

  // Tools & Design
  {
    id: "git",
    label: "Git",
    category: "tools",
    aliases: ["git", "version control"],
    patterns: [
      /(?<![a-z0-9+#])git(?!hub|lab)(?![a-z0-9+#])/i,
      /(?<![a-z0-9+#])version\s+control(?![a-z0-9+#])/i,
    ],
    interviewPrompt:
      "How do you use Git branches, pull requests, and conflict resolution when collaborating with teammates?",
  },
  {
    id: "github",
    label: "GitHub",
    category: "tools",
    aliases: ["github", "gitlab", "bitbucket"],
    interviewPrompt:
      "How do you keep a project repository readable on GitHub through meaningful commits, READMEs, and pull request reviews?",
  },
  {
    id: "figma",
    label: "Figma",
    category: "tools",
    aliases: ["figma", "wireframing", "ui/ux", "prototyping"],
    interviewPrompt:
      "Walk through how you turn a user requirement into a wireframe or interactive prototype in Figma.",
  },
  {
    id: "jira",
    label: "Jira",
    category: "tools",
    aliases: ["jira", "confluence"],
    interviewPrompt:
      "How do you break a feature down into clear, trackable tasks or bug tickets in Jira?",
  },

  // Business & Soft Skills
  {
    id: "communication",
    label: "Communication",
    category: "soft-skills",
    aliases: ["communication", "written communication", "verbal communication", "presentation skills"],
    interviewPrompt:
      "Tell me about a time you explained a technical concept or project update to someone outside your specialisation.",
  },
  {
    id: "teamwork",
    label: "Teamwork & Collaboration",
    category: "soft-skills",
    aliases: ["teamwork", "collaboration", "team player", "cross-functional"],
    interviewPrompt:
      "Describe a group project where teammates disagreed on an approach. How did you help reach a decision?",
  },
  {
    id: "problem-solving",
    label: "Problem Solving",
    category: "soft-skills",
    aliases: ["problem solving", "problem-solving", "troubleshooting", "debugging"],
    interviewPrompt:
      "Share a difficult bug or project bottleneck you faced and the logical steps you took to resolve it.",
  },
  {
    id: "leadership",
    label: "Leadership",
    category: "soft-skills",
    aliases: ["leadership", "ownership", "mentoring"],
    interviewPrompt:
      "Give an example of when you took ownership of a task or helped unblock peers without being asked.",
  },
  {
    id: "analytical-thinking",
    label: "Analytical Thinking",
    category: "soft-skills",
    aliases: ["analytical thinking", "analytical skills", "critical thinking"],
    interviewPrompt:
      "How do you break down an ambiguous requirement before writing code or proposing a solution?",
  },
  {
    id: "stakeholder-management",
    label: "Stakeholder Management",
    category: "business",
    aliases: ["stakeholder management", "client communication", "requirement gathering", "requirements gathering"],
    interviewPrompt:
      "How would you clarify incomplete requirements from a manager or client before starting implementation?",
  },
  {
    id: "project-management",
    label: "Project Management",
    category: "business",
    aliases: ["project management", "time management", "prioritization", "prioritisation"],
    interviewPrompt:
      "How do you prioritise multiple deadlines during exams, internships, or parallel project work?",
  },
  {
    id: "technical-writing",
    label: "Documentation & Technical Writing",
    category: "business",
    aliases: ["technical writing", "documentation"],
    interviewPrompt:
      "What key sections do you include in project or API documentation so another developer can run it quickly?",
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildAliasPatterns(skill: SkillDefinition): RegExp[] {
  if (skill.patterns && skill.patterns.length > 0) {
    return skill.patterns;
  }
  return skill.aliases.map((alias) => {
    const escaped = escapeRegex(alias).replace(/\s+/g, "\\s+");
    return new RegExp(`(?<![a-z0-9+#])${escaped}(?![a-z0-9+#])`, "i");
  });
}

const COMPILED_TAXONOMY = SKILL_TAXONOMY.map((skill) => ({
  skill,
  patterns: buildAliasPatterns(skill),
}));

/**
 * Extracts canonical skills found in text using boundary-aware deterministic regex matching.
 * Never infers or fabricates skills absent from the input text.
 */
export function extractSkills(text: string): SkillDefinition[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const matched: SkillDefinition[] = [];
  for (const entry of COMPILED_TAXONOMY) {
    if (entry.patterns.some((pattern) => pattern.test(text))) {
      matched.push(entry.skill);
    }
  }

  return matched.sort((a, b) => a.label.localeCompare(b.label));
}
