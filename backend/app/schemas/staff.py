
from pydantic import BaseModel, EmailStr, Field


class StaffCreate(BaseModel):
    employee_id: str = Field(min_length=1, max_length=30)
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone_number: str = Field(min_length=7, max_length=20)
    department: str | None = Field(default=None, max_length=100)
    password: str = Field(min_length=8)
    role_id: int = Field(gt=0)
    is_active: bool = True


class StaffUpdate(BaseModel):
    employee_id: str | None = Field(default=None, min_length=1, max_length=30)
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    email: EmailStr | None = None
    phone_number: str | None = Field(default=None, min_length=7, max_length=20)
    department: str | None = Field(default=None, max_length=100)
    role_id: int | None = Field(default=None, gt=0)


class StaffResponse(BaseModel):
    id: int
    employee_id: str | None = None
    full_name: str
    email: str
    phone_number: str | None = None
    department: str | None = None
    role_id: int
    role_name: str
    is_active: bool
