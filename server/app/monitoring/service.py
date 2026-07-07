
import random
from datetime import datetime, timedelta, timezone
from typing import List, Dict

from app.core.config import settings


class MonitoringService:
    def __init__(self):
        self.mock = settings.OCI_MOCK_MODE
        if not self.mock:
            import oci
            self.config = oci.config.from_file(profile_name=settings.OCI_CONFIG_PROFILE)
            self.client = oci.monitoring.MonitoringClient(self.config)
            self.compartment_id = settings.OCI_COMPARTMENT_ID

    def _mock_series(self, base: float, spread: float, points: int = 24) -> List[Dict]:
        now = datetime.now(timezone.utc)
        series = []
        value = base
        for i in range(points):
            value = max(0, min(100, value + random.uniform(-spread, spread)))
            ts = now - timedelta(hours=points - i)
            series.append({"timestamp": ts.strftime("%H:%M"), "value": round(value, 1)})
        return series

    def cpu_usage(self) -> List[Dict]:
        if self.mock:
            return self._mock_series(base=45, spread=12)
        # real: self.client.summarize_metrics_data(compartment_id=..., ...)
        raise NotImplementedError

    def memory_usage(self) -> List[Dict]:
        if self.mock:
            return self._mock_series(base=60, spread=8)
        raise NotImplementedError

    def disk_usage(self) -> List[Dict]:
        if self.mock:
            return self._mock_series(base=38, spread=5)
        raise NotImplementedError

    def network_throughput(self) -> List[Dict]:
        if self.mock:
            return self._mock_series(base=250, spread=60, points=24)
        raise NotImplementedError

    def summary(self) -> Dict:
        return {
            "running_instances": 2,
            "stopped_instances": 1,
            "provisioning_instances": 1,
            "total_storage_gb": 512,
            "storage_used_gb": 187,
            "object_storage_buckets": 4,
            "monthly_cost_estimate_usd": 142.30,
            "open_alerts": 1,
        }


monitoring_service = MonitoringService()
