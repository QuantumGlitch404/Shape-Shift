# Project documentation

Start with the [root README](../README.md) for setup and deployment steps.

| Document | What it covers |
|---|---|
| [Vercel deployment](./DEPLOYMENT_VERCEL.md) | Importing the web workspace, setting environment variables, migrations, preview environments, and smoke tests |
| [API reference](./API_REFERENCE.md) | Route methods, authentication, request bodies, and expected responses |
| [Security and privacy](./SECURITY_PRIVACY.md) | Account boundaries, extension permissions, stored data, and known gaps |
| [System design](./SYSTEM_DESIGN.md) | How the website, database, and extension work together |
| [Motion and interaction](./INTERACTION_MOTION.md) | Page transitions, previews, and reduced-motion support |
| [Architecture](./codebase/ARCHITECTURE.md) | Main request and data flows |
| [Codebase structure](./codebase/STRUCTURE.md) | Where to find each part of the project |
| [Technology stack](./codebase/STACK.md) | Frameworks, tools, and environment variables |
| [Coding conventions](./codebase/CONVENTIONS.md) | Naming, formatting, and error handling |
| [Integrations](./codebase/INTEGRATIONS.md) | Clerk, PostgreSQL, Chrome APIs, and optional AI suggestions |
| [Testing](./codebase/TESTING.md) | Checks available in the repository |
| [Known concerns](./codebase/CONCERNS.md) | Limits to consider before production use |
| [Project overview](../SHAPESHIFT_PPT_EXPLANATION.md) | A plain-language explanation for a presentation |

These notes describe the code in this repository. They do not configure Clerk, PostgreSQL, Vercel, or the browser extension for you. The project owner still needs to set those accounts up and run the live deployment checks.
