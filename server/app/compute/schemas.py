from typing import Optional
from pydantic import BaseModel


class Instance(BaseModel):
    id: str
    display_name: str
    shape: str
    lifecycle_state: str
    public_ip: Optional[str] = None
    private_ip: Optional[str] = None
    cpu: float = 0
    memory_gb: float = 0
    availability_domain: str = ""
    time_created: str = ""


class CreateInstanceRequest(BaseModel):
    display_name: str
    shape: str = "VM.Standard.E4.Flex"
    availability_domain: str = "AD-1"


class InstanceActionResponse(BaseModel):
    id: str
    lifecycle_state: str
    message: str
