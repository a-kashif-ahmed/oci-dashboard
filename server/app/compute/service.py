"""
ComputeService: the single place that talks to Oracle Cloud.

This is the wrapper pattern called out in the project spec - the rest of
the app (router, frontend) never imports the OCI SDK directly, it only
calls methods on this class. That means:

  - swapping mock -> real OCI is a one-line config change (OCI_MOCK_MODE)
  - it's easy to unit test the API layer without live cloud credentials
  - if OCI ever changes their SDK, only this file needs to change
"""
import random
import time
import uuid
from datetime import datetime, timezone
from typing import List

from app.core.config import settings
from app.compute.schemas import Instance

SHAPES = ["VM.Standard.E4.Flex", "VM.Standard3.Flex", "VM.Standard.E2.1.Micro"]
STATES = ["RUNNING", "STOPPED", "PROVISIONING"]


class ComputeService:
    def __init__(self):
        self.mock = settings.OCI_MOCK_MODE
        if self.mock:
            # seed a handful of realistic-looking fake instances
            self._instances: List[Instance] = [
                Instance(
                    id=f"ocid1.instance.oc1..mock{i:04d}",
                    display_name=name,
                    shape=random.choice(SHAPES),
                    lifecycle_state=state,
                    public_ip=f"140.238.{random.randint(1,254)}.{random.randint(1,254)}" if state == "RUNNING" else None,
                    private_ip=f"10.0.0.{i+10}",
                    cpu=round(random.uniform(5, 85), 1),
                    memory_gb=round(random.uniform(1, 16), 1),
                    availability_domain=f"AD-{(i % 3) + 1}",
                    time_created=datetime.now(timezone.utc).isoformat(),
                )
                for i, (name, state) in enumerate([
                    ("api-gateway-01", "RUNNING"),
                    ("worker-node-02", "RUNNING"),
                    ("db-replica-03", "STOPPED"),
                    ("staging-web-04", "PROVISIONING"),
                ])
            ]
        else:
            # Real OCI SDK path. Requires a valid ~/.oci/config (or
            # instance principal auth) and OCI_COMPARTMENT_ID to be set.
            import oci  # imported lazily so mock mode has zero OCI dependency at runtime
            self.oci = oci
            self.config = oci.config.from_file(profile_name=settings.OCI_CONFIG_PROFILE)
            self.client = oci.core.ComputeClient(self.config)
            self.compartment_id = settings.OCI_COMPARTMENT_ID

    # ---------- read ----------

    def list_instances(self) -> List[Instance]:
        if self.mock:
            return self._instances
        resp = self.client.list_instances(compartment_id=self.compartment_id)
        return [
            Instance(
                id=i.id,
                display_name=i.display_name,
                shape=i.shape,
                lifecycle_state=i.lifecycle_state,
                availability_domain=i.availability_domain,
                time_created=str(i.time_created),
            )
            for i in resp.data
        ]

    def get_instance(self, instance_id: str) -> Instance:
        if self.mock:
            for inst in self._instances:
                if inst.id == instance_id:
                    return inst
            raise ValueError("Instance not found")
        i = self.client.get_instance(instance_id).data
        return Instance(
            id=i.id, display_name=i.display_name, shape=i.shape,
            lifecycle_state=i.lifecycle_state, availability_domain=i.availability_domain,
            time_created=str(i.time_created),
        )

    # ---------- write / lifecycle ----------

    def create_instance(self, display_name: str, shape: str, availability_domain: str) -> Instance:
        if self.mock:
            inst = Instance(
                id=f"ocid1.instance.oc1..mock{uuid.uuid4().hex[:8]}",
                display_name=display_name,
                shape=shape,
                lifecycle_state="PROVISIONING",
                private_ip=f"10.0.0.{random.randint(20, 250)}",
                availability_domain=availability_domain,
                cpu=0, memory_gb=0,
                time_created=datetime.now(timezone.utc).isoformat(),
            )
            self._instances.append(inst)
            return inst
        # Real SDK call would build a LaunchInstanceDetails object here.
        raise NotImplementedError("Wire this up with oci.core.models.LaunchInstanceDetails")

    def start_instance(self, instance_id: str) -> Instance:
        return self._transition(instance_id, "RUNNING", real_action="instance_action", real_param="START")

    def stop_instance(self, instance_id: str) -> Instance:
        return self._transition(instance_id, "STOPPED", real_action="instance_action", real_param="STOP")

    def restart_instance(self, instance_id: str) -> Instance:
        return self._transition(instance_id, "RUNNING", real_action="instance_action", real_param="SOFTRESET")

    def delete_instance(self, instance_id: str) -> Instance:
        if self.mock:
            for inst in self._instances:
                if inst.id == instance_id:
                    inst.lifecycle_state = "TERMINATED"
                    return inst
            raise ValueError("Instance not found")
        self.client.terminate_instance(instance_id)
        return self.get_instance(instance_id)

    def _transition(self, instance_id: str, new_state: str, real_action: str, real_param: str) -> Instance:
        if self.mock:
            for inst in self._instances:
                if inst.id == instance_id:
                    inst.lifecycle_state = new_state
                    if new_state == "RUNNING" and not inst.public_ip:
                        inst.public_ip = f"140.238.{random.randint(1,254)}.{random.randint(1,254)}"
                    return inst
            raise ValueError("Instance not found")
        getattr(self.client, real_action)(instance_id=instance_id, action=real_param)
        # OCI actions are async; poll or return current (pending) state
        return self.get_instance(instance_id)


# module-level singleton so the in-memory mock list persists across requests
compute_service = ComputeService()
