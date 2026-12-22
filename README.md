# AI-Driven Bank Loan Analyzer with Guarantor

An AI-assisted bank loan analysis system designed to help bank staff
review loan applications, organize applicant and guarantor information,
and support more consistent lending decisions.

> **Project status:** Final Year Project --- under development. Features
> listed as planned or in progress are not presented as completed
> functionality.

## Overview

The **AI-Driven Bank Loan Analyzer with Guarantor** aims to provide a
centralized platform for managing loan applications and supporting their
assessment. Applicants will be able to submit loan information and track
application status, while authorized bank staff will be able to review
applications through a web dashboard.

The system is intended to support several loan categories, including:

-   House construction
-   Home purchase
-   Car financing
-   Personal loans
-   Business loans(startup)

The analyzer is designed as a decision-support system. Its AI-generated
results are intended to assist bank officers; final lending decisions
remain with authorized bank personnel.

## Main Objectives

-   Organize loan applications and related documents in one system.
-   Maintain applicant and guarantor information.
-   Provide secure, role-based access for bank staff.
-   Help identify inconsistencies in submitted financial information.
-   Use AI/ML techniques to support document review and repayment-risk
    assessment.
-   Allow applicants to track the progress of their applications.

## Planned System Features

### Authentication and Access Management

-   Staff login and logout.
-   Role-based access for Administrators and Loan Officers.
-   Permission-based access to protected pages and APIs.
-   Failed-login attempt tracking and temporary account lockout.
-   Staff account and role management by authorized administrators.

### Loan Application Management

-   Support for different loan types.
-   Applicant and guarantor information management.
-   Loan application review and status tracking.
-   Document upload and checklist-based document review.

### AI-Assisted Analysis

The following AI capabilities are part of the project scope and may be
implemented incrementally:

-   **Document processing:** OCR and text extraction from uploaded
    documents.
-   **Transaction categorization:** Identify transaction types such as
    salary, business income, expenses, transfers, and instalments.
-   **Income discrepancy detection:** Highlight differences between
    declared income and information extracted from bank statements.
-   **Anomaly detection:** Identify unusual patterns that may need
    further review.
-   **Repayment-risk assessment:** Explore machine-learning models to
    estimate repayment risk.
-   **Guideline assistant:** A retrieval-augmented generation (RAG)
    assistant to answer questions using approved loan-guideline
    documents.
-   **Agentic workflow support:** Use workflow orchestration to assist
    with document checks and preparation of review summaries.

AI outputs are intended for decision support only and must be reviewed
by authorized staff.

## Technology Stack

  -----------------------------------------------------------------------
  Area                                Technologies
  ----------------------------------- -----------------------------------
  Frontend                            React, JavaScript, CSS

  Backend                             Python, FastAPI

  Database                            PostgreSQL

  API                                 REST API

  Authentication                      Token-based authentication and
                                      role-based permissions

  AI/ML (planned/in progress)         Python, Pandas, NumPy, scikit-learn

  Document processing (planned/in     OCR and text extraction tools
  progress)                           

  RAG / agentic workflows (planned/in RAG libraries and LangGraph
  progress)                           
  -----------------------------------------------------------------------

The exact tools and versions may change during development.

## Project Structure

The repository currently separates the frontend and backend:

``` text
AI-Driven-Bank-Loan-Analyzer/
├── backend/
│   └── app/
│       ├── api/
│       ├── core/
│       ├── db/
│       ├── schemas/
│       └── services/
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       └── services/
├── .gitignore
└── README.md
```

The structure may expand as additional modules are developed.

## Getting Started

### Prerequisites

Install the following tools before running the project:

-   Python (a version supported by the backend dependencies)
-   Node.js and npm
-   PostgreSQL
-   Git

### 1. Clone the repository

``` bash
git clone https://github.com/Momnaaa/AI-Driven-Bank-Loan-Analyzer.git
cd AI-Driven-Bank-Loan-Analyzer
```

### 2. Configure the backend environment

Create `backend/.env` and add your local PostgreSQL and authentication
settings:

``` env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bank_loan_analyzer
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

JWT_SECRET=generate_a_private_random_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Use your own local database credentials and a newly generated secret.
**Never commit `.env` files, database passwords, API keys, or JWT
secrets to GitHub.**

### 3. Set up the backend

From the project root, create and activate a virtual environment:

``` bash
python -m venv .venv
```

Windows PowerShell:

``` powershell
.\.venv\Scripts\Activate.ps1
```

Install the backend dependencies using the dependency file available in
the repository. For example, if the project contains `requirements.txt`:

``` bash
pip install -r backend/requirements.txt
```

Start the FastAPI application using the entry point configured in the
project. The exact command depends on the repository's application entry
point.

### 4. Set up the frontend

Open a second terminal:

``` bash
cd frontend
npm install
npm run dev
```

Use the local URL printed by Vite in the terminal to open the frontend.

> **Note:** Setup commands may need adjustment to match the dependency
> files and application entry point in the latest repository version.

## Testing

Testing is being carried out alongside development. Sprint 1 includes
authentication and access-management scenarios such as:

-   Successful login with valid credentials.
-   Rejection of invalid credentials.
-   Failed-login attempt tracking and temporary account lockout.
-   Login attempts during account lockout.
-   Logout and session invalidation.
-   Role-based access to protected pages and APIs.
-   Staff account and role administration.

Test cases are recorded with their execution results. A test is marked
as passed only when the expected behavior has been verified.

## Security and Data Handling

-   Keep secrets and credentials in environment variables.
-   Use role-based access control for protected functionality.
-   Restrict access to applicant and guarantor information.
-   Use synthetic or fictional data for development and demonstrations
    unless proper authorization is obtained for other data.
-   Treat AI results as supporting information, not automatic loan
    approval or rejection.

## Project Scope and Limitations

This is an academic Final Year Project under development. It is not a
production banking platform and is not connected to NADRA, private bank
systems, or credit bureaus. Any sample data used for development and
testing should be fictional or synthetic.

## Contributors

Add the names and responsibilities of all project team members here.

## License

This project is developed for academic purposes. Add a license here if
the team decides to distribute the project under a specific open-source
license.
