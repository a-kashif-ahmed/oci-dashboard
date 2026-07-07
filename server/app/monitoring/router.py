from fastapi import APIRouter, Depends

from app.auth.deps import get_current_user
from app.db.models import User
from app.monitoring.service import monitoring_service

router = APIRouter(prefix="/monitoring", tags=["monitoring"])


@router.get("/cpu")
def cpu(user: User = Depends(get_current_user)):
    return monitoring_service.cpu_usage()


@router.get("/memory")
def memory(user: User = Depends(get_current_user)):
    return monitoring_service.memory_usage()


@router.get("/storage")
def storage(user: User = Depends(get_current_user)):
    return monitoring_service.disk_usage()


@router.get("/network")
def network(user: User = Depends(get_current_user)):
    return monitoring_service.network_throughput()


@router.get("/summary")
def summary(user: User = Depends(get_current_user)):
    return monitoring_service.summary()
