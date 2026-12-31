import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.auth import router as auth_router
from backend.app.api.roles import router as roles_router
from backend.app.api.staff import router as staff_router
from backend.app.api.audit import router as audit_router
from backend.app.api.applications import router as applications_router


app = FastAPI(
    title="AI-Driven Bank Loan Analyzer",
    description="Backend API for the Bank Loan Analyzer project",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        os.getenv("FRONTEND_URL", "http://localhost:5173"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(roles_router)
app.include_router(staff_router)
app.include_router(audit_router)
app.include_router(applications_router)


@app.get("/")
def home():
    return {"message": "Bank Loan Analyzer API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
