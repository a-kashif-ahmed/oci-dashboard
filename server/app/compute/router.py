from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, require_role
from app.db.database import get_db
from app.db.models import User, AuditLog
from app.compute.schemas import Instance, CreateInstanceRequest, InstanceActionResponse
from app.compute.service import compute_service

router = APIRouter(prefix="/compute", tags=["compute"])


def _log(db: Session, user: User, action: str, detail: str = ""):
    db.add(AuditLog(username=user.username, action=action, detail=detail))
    db.commit()


@router.get("/list", response_model=List[Instance])
def list_instances(user: User = Depends(get_current_user)):
    return compute_service.list_instances()


@router.get("/{instance_id}", response_model=Instance)
def get_instance(instance_id: str, user: User = Depends(get_current_user)):
    try:
        return compute_service.get_instance(instance_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/create", response_model=Instance)
def create_instance(
    payload: CreateInstanceRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("admin", "developer")),
):
    inst = compute_service.create_instance(payload.display_name, payload.shape, payload.availability_domain)
    _log(db, user, "compute.create", inst.display_name)
    return inst


@router.post("/{instance_id}/start", response_model=InstanceActionResponse)
def start_instance(instance_id: str, db: Session = Depends(get_db), user: User = Depends(require_role("admin", "developer"))):
    try:
        inst = compute_service.start_instance(instance_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    _log(db, user, "compute.start", instance_id)
    return InstanceActionResponse(id=inst.id, lifecycle_state=inst.lifecycle_state, message="Start requested")


@router.post("/{instance_id}/stop", response_model=InstanceActionResponse)
def stop_instance(instance_id: str, db: Session = Depends(get_db), user: User = Depends(require_role("admin", "developer"))):
    try:
        inst = compute_service.stop_instance(instance_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    _log(db, user, "compute.stop", instance_id)
    return InstanceActionResponse(id=inst.id, lifecycle_state=inst.lifecycle_state, message="Stop requested")


@router.post("/{instance_id}/restart", response_model=InstanceActionResponse)
def restart_instance(instance_id: str, db: Session = Depends(get_db), user: User = Depends(require_role("admin", "developer"))):
    try:
        inst = compute_service.restart_instance(instance_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    _log(db, user, "compute.restart", instance_id)
    return InstanceActionResponse(id=inst.id, lifecycle_state=inst.lifecycle_state, message="Restart requested")


@router.delete("/{instance_id}", response_model=InstanceActionResponse)
def delete_instance(instance_id: str, db: Session = Depends(get_db), user: User = Depends(require_role("admin"))):
    try:
        inst = compute_service.delete_instance(instance_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    _log(db, user, "compute.delete", instance_id)
    return InstanceActionResponse(id=inst.id, lifecycle_state=inst.lifecycle_state, message="Termination requested")
