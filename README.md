# 🏦 AI-Driven Bank Loan Analyzer with Guarantor

```{=html}
<p align="center">
```
`<strong>`{=html}An intelligent, secure, and organized platform for
supporting bank loan application review.`</strong>`{=html}
```{=html}
</p>
```
```{=html}
<p align="center">
```
`<img alt="Project" src="https://img.shields.io/badge/Project-Final%20Year%20Project-2563EB?style=for-the-badge">`{=html}
`<img alt="Status" src="https://img.shields.io/badge/Status-Under%20Development-F59E0B?style=for-the-badge">`{=html}
`<img alt="Backend" src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white">`{=html}
`<img alt="Frontend" src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black">`{=html}
`<img alt="Database" src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white">`{=html}
```{=html}
</p>
```

------------------------------------------------------------------------

## 📌 Project Overview

The **AI-Driven Bank Loan Analyzer with Guarantor** is a Final Year
Project focused on improving the organization and review of bank loan
applications through a centralized digital platform and AI-assisted
analysis.

The system is being developed for two main user groups:

-   **Applicants:** submit loan-related information and documents, and
    track application progress.
-   **Bank staff:** review applications, examine applicant and guarantor
    information, and use authorized dashboard features to support the
    loan assessment process.

The platform is intended to support bank officers with structured
information and AI-generated insights. **It does not make automatic loan
approval or rejection decisions.** Final decisions remain with
authorized bank personnel.

## 🎯 Project Objectives

-   Digitize and organize the loan application review process.
-   Maintain applicant, guarantor, and loan application information.
-   Provide secure access based on staff roles and permissions.
-   Support document collection and document review.
-   Help identify possible inconsistencies in financial information.
-   Explore AI/ML techniques for financial analysis and repayment-risk
    support.
-   Give applicants a way to follow the progress of their applications.

## ✨ Key System Modules

### 🔐 1. Authentication & Access Management

-   Staff login and logout.
-   Role-based access for Administrators and Loan Officers.
-   Permission-based protection for pages and APIs.
-   Failed-login attempt tracking and temporary account lockout.
-   Administrator management of staff accounts and roles.

### 📄 2. Loan Application Management

The planned loan categories include:

-   🏠 House construction
-   🏡 Home purchase
-   🚗 Car financing
-   👤 Personal loans
-   🏢 Business loans

The application workflow is intended to support applicant details,
guarantor information, document submission, application review, and
status tracking.

### 🤝 3. Guarantor Information

The system is designed to collect and organize guarantor details
alongside the applicant's loan information, helping authorized staff
review the supporting information associated with an application.

### 🤖 4. AI-Assisted Financial Analysis

The project scope includes the following AI capabilities, which are
being developed or evaluated incrementally:

  -----------------------------------------------------------------------
  AI capability                       Purpose
  ----------------------------------- -----------------------------------
  📷 OCR & document extraction        Extract relevant text and
                                      information from uploaded
                                      documents.

  💳 Transaction categorization       Categorize transactions such as
                                      salary, business income, expenses,
                                      transfers, and instalments.

  🔎 Income discrepancy detection     Highlight differences between
                                      declared income and information
                                      found in bank statements.

  🚩 Anomaly detection                Identify unusual financial patterns
                                      for further review.

  📊 Repayment-risk assessment        Explore ML models to estimate
                                      repayment risk and support officer
                                      review.

  💬 Loan guideline assistant         Use retrieval-augmented generation
                                      (RAG) to answer questions from
                                      approved loan-guideline documents.

  🧩 Agentic workflow support         Explore workflows for document
                                      checking and preparation of
                                      application review summaries.
  -----------------------------------------------------------------------

> **Responsible AI:** AI-generated results are intended to support human
> review. They are not a substitute for verification by bank staff and
> do not automatically approve or reject applications.

## 🧰 Technology Stack

  -----------------------------------------------------------------------
  Component                           Technology
  ----------------------------------- -----------------------------------
  Frontend                            React, JavaScript, CSS

  Backend                             Python, FastAPI

  Database                            PostgreSQL

  API communication                   REST API

  Authentication                      Token-based authentication and
                                      role-based permissions

  Data processing                     Pandas, NumPy

  Machine learning                    scikit-learn

  Document processing                 OCR and text-extraction tools

  RAG and agentic workflows           RAG libraries and LangGraph
  -----------------------------------------------------------------------

*Some AI tools and components are planned or under evaluation. The stack
may change as development progresses.*

## 🏗️ System Architecture

The project follows a client-server approach with separate frontend and
backend components.

``` text
                  👤 System Users
                        |
             +----------+----------+
             |                     |
       🌐 Web Dashboard       📱 Applicant App
             |                     |
             +----------+----------+
                        |
                  🔗 REST APIs
                        |
                 ⚙️ FastAPI Backend
                        |
          +-------------+-------------+
          |             |             |
      🔐 Auth       📄 Loan       🤖 AI/ML
      & Access      Services      Services
          |             |             |
          +-------------+-------------+
                        |
                 🗄️ PostgreSQL
```

This is a high-level conceptual view. The final architecture may evolve
as modules are implemented.

## 📁 Repository Structure

``` text
AI-Driven-Bank-Loan-Analyzer/
│
├── backend/
│   └── app/
│       ├── api/             # API routes
│       ├── core/            # Core security and dependencies
│       ├── db/              # Database configuration
│       ├── schemas/         # Request and response schemas
│       └── services/        # Application business logic
│
├── frontend/
│   └── src/
│       ├── components/      # Reusable UI components
│       ├── context/         # Shared application state
│       └── services/        # API communication
│
├── .gitignore
└── README.md
```

*Additional folders and modules may be added as the project grows.*

## 🚀 Getting Started

### 📋 Prerequisites

Make sure you have the following installed:

-   [Python](https://www.python.org/)
-   [Node.js and npm](https://nodejs.org/)
-   [PostgreSQL](https://www.postgresql.org/)
-   [Git](https://git-scm.com/)

### 1️⃣ Clone the repository

``` bash
git clone https://github.com/Momnaaa/AI-Driven-Bank-Loan-Analyzer.git
cd AI-Driven-Bank-Loan-Analyzer
```

### 2️⃣ Configure environment variables

Create a `backend/.env` file and add your local database and
authentication settings:

``` env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bank_loan_analyzer
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_private_random_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

🔒 **Security reminder:** Use your own local credentials and generate a
private random JWT secret. Never commit `.env` files, passwords, API
keys, or secret tokens to GitHub.

### 3️⃣ Set up the backend

From the project root, create a virtual environment:

``` bash
python -m venv .venv
```

Activate it in Windows PowerShell:

``` powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies using the dependency file included in the
repository. For example, if the backend has a `requirements.txt` file:

``` bash
pip install -r backend/requirements.txt
```

Start the FastAPI application using the entry point and command
configured in the repository.

### 4️⃣ Set up the frontend

Open another terminal:

``` bash
cd frontend
npm install
npm run dev
```

Open the local development URL shown in the terminal.

> ℹ️ **Setup note:** The exact dependency-file path and backend start
> command should be checked against the current repository. These
> instructions may need adjustment as the project structure develops.

## 🧪 Testing & Quality Assurance

Testing is performed alongside implementation. Sprint 1 includes test
scenarios for authentication and access management, such as:

-   ✅ Successful login with valid credentials.
-   ✅ Rejection of invalid login credentials.
-   🔐 Failed-login attempt tracking and temporary account lockout.
-   🔐 Login attempts during the lockout period.
-   🚪 Logout and session invalidation.
-   🛡️ Role-based access to protected pages and APIs.
-   👥 Staff account and role administration.

Test execution results are documented in the project's extended test
cases. A scenario should be marked **Passed** only after its expected
behavior has been verified. Partially verified scenarios should remain
clearly identified as pending or partially passed.

## 🛡️ Security, Privacy & Responsible Data Use

-   Store credentials and secrets in environment variables.
-   Apply role-based access control to protected functionality.
-   Limit access to applicant and guarantor information to authorized
    users.
-   Use synthetic or fictional data for development and demonstrations
    unless other data is properly authorized.
-   Protect sensitive information and avoid committing private data to
    the repository.
-   Treat AI outputs as decision-support information requiring human
    review.

## ⚠️ Project Scope & Limitations

This repository contains an academic Final Year Project that is **under
development**. It is not a production banking platform and is not
connected to NADRA, private bank systems, or credit bureaus.

Some AI capabilities described above are part of the project scope and
may still be planned, under development, or under evaluation. The README
will be updated as these modules are implemented and tested.

## 👩‍💻 Contributors

Add the project team members and their responsibilities here.

  Team member    Responsibility
  -------------- --------------------------------------------
  Project team   Analysis, design, development, and testing

## 📚 Academic Project

Developed as a **BS Software Engineering Final Year Project**.

------------------------------------------------------------------------

```{=html}
<p align="center">
```
`<strong>`{=html}🏦 AI-Driven Bank Loan Analyzer with
Guarantor`</strong>`{=html}`<br>`{=html} `<sub>`{=html}Smarter analysis.
Structured reviews. Human-led decisions.`</sub>`{=html}
```{=html}
</p>
```
