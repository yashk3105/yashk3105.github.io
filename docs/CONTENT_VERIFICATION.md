# Content verification report

_Last updated: 5 December 2026_

This file is the source of truth for every fact on the site. Each fact has a status:

| Status | Meaning | Published in production? |
| --- | --- | --- |
| **verified** | Matches Yash's Master résumé (supplied 5 Dec 2026) or Yash's own instruction in the project thread | Yes |
| **provided** | Stated by Yash in the project brief, not contradicted by the résumé | Yes |
| **pending** | Not in the Master résumé, or not yet supplied | **No.** It appears only in preview builds (`npm run build:preview`), with a "Pending verification" badge |

**Sources.** Primary source: `Yash_Khairnar_Resume_Master.pdf`. Yash also uploaded about 50 role-tailored versions. Those were used only to cross-check. A claim that appears **only** in tailored versions (for example Kubernetes, Spring Boot, Okta, AWS Lambda, AWS Step Functions) is **not** published. One exception is the 20,000+ daily visitors figure: it is in the brief and in many tailored versions, so it is published. LinkedIn blocks automated access, so nothing comes from LinkedIn itself.

---

## 1. Identity and links (`src/data/site.ts`)

| Fact | Value | Source | Status |
| --- | --- | --- | --- |
| Headline title | Technical Lead \| AI Engineer \| Forward Deployed Engineer (used everywhere a headline title appears, including the ID card) | Yash, in thread. "Strictly" this title. | verified |
| Employer name | "IBM" only, never "IBM Consulting" | Yash, in thread | verified |
| Location | Atlanta, GA | Résumé | verified |
| Email | yashk3105@gmail.com | Yash, in thread. The résumé lists an outlook.com address; the site uses the Gmail address Yash asked for. | verified |
| LinkedIn | https://www.linkedin.com/in/yashkhairnar | Résumé header | verified |
| GitHub | not shown | Yash asked to remove it | removed |
| Phone | not shown | Never published | n/a |
| Résumé PDF | `/resume/Yash_Khairnar_Resume.pdf` | Generated from the Master résumé: no phone number, Gmail address, headline title, no client names | verified |
| Headshot | `/images/yash-*.webp` on the ID card | Uploaded by Yash in the thread | verified |

## 2. Employment (`src/content/profile.ts → roles`)

Yash's rules: one IBM role under the headline title, and **no client names anywhere** (site, résumé PDF, this file). Engagements are described by industry ("Fortune 500 healthcare payer", "Fortune 500 life-sciences company").

| Role | Dates | Status |
| --- | --- | --- |
| IBM, Technical Lead \| AI Engineer \| Forward Deployed Engineer (three client engagements: clinical agentic AI, health-cloud data engineering, claims systems) | Nov 2023 – Present | verified |
| Fortune 500 health insurer, Developer Senior | Jun 2021 – Oct 2023 | verified |

Bullets are condensed from the Master résumé without adding claims. The ID card shows total experience (5+ years, from Jun 2021) and the domains Healthcare | Agentic AI | Finance. "Finance" reflects the claims payment, payment-integrity and fraud-detection work.

## 3. Metrics (`src/content/profile.ts → metrics`)

| Metric | Engagement | Source | Status |
| --- | --- | --- | --- |
| 80% analyst productivity | Clinical agentic AI | Résumé | verified |
| $15M+ annual budget reallocation | Clinical agentic AI | Résumé | verified |
| 50% reporting efficiency | Clinical agentic AI (Streamlit dashboard) | Résumé | verified |
| 40% faster claims processing | Claims systems | Résumé | verified |
| 90% less manual reporting effort | Claims systems | Résumé | verified |
| 20,000+ daily portal visitors | Health-cloud data engineering | Brief + tailored résumés | verified |

## 4. Projects (`src/content/projects.ts`)

| Project | Status |
| --- | --- |
| 01 Clinical Agentic AI Platform | verified (résumé). The diagram is illustrative. |
| 02 Claims Automation & Analytics | verified (résumé) |
| 03 Patient & Provider Portal Data Integration | verified (résumé) |
| 04 Full-Stack .NET & React | pending, hidden. Not in any résumé. |

## 5. Skills (`src/content/skills.ts`)

- **Added or now verified from the résumé:** LangChain, Amazon Bedrock, agent orchestration, agent observability, AutoML, Snowflake, Teradata, Databricks, PostgreSQL, master data management, AWS, S3, Glue, Streamlit, Salesforce Health Cloud, Tableau & Power BI, Java.
- **Removed:** C# / .NET (in no résumé).
- **Still hidden:** AWS Lambda and AWS Step Functions. They are only in the brief and the tailored résumés, not the Master.
- TypeScript, React and Next.js stay listed as "provided" by the brief.

## 6. Education and recognition

| Fact | Status |
| --- | --- |
| M.S. Information Systems (Big Data Analytics), Georgia State University, May 2022 | verified |
| B.Tech, Computer Science and Engineering, SRM University, Dec 2018 | verified |
| Six-time Best Speaker, Toastmasters | verified |
| State-level deadlifting champion | verified |

## 7. Interests

- **Shown:** powerlifting, public speaking and scuba diving (PADI Open Water Diver). All three are from the résumé.
- **Hidden:** running, tennis and reading. They are not in the résumé.

## 8. Confidentiality checks

- No client code, endpoints, identifiers, schemas or patient data appear anywhere.
- No client names appear anywhere; engagements are described by industry.
- The phone number and the outlook.com email are never published.
- Architecture Lab simulations are generic and synthetic.
