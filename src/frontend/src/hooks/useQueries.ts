import { createActor } from "@/backend";
import type { FileRecord, WorkOrderId, WorkOrderStatus } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useWorkOrder(id: WorkOrderId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["workOrder", id],
    queryFn: async () => {
      if (!actor || !id) return null;
      const res = await actor.getWorkOrder(id);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    enabled: !!actor && !isFetching && !!id,
    retry: false,
  });
}

export function useListWorkOrders() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["workOrders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listWorkOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateWorkOrder() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: WorkOrderId;
      clientName: string;
      description: string;
      status: WorkOrderStatus;
      estimatedFinish: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.createWorkOrder(
        vars.id,
        vars.clientName,
        vars.description,
        vars.status,
        vars.estimatedFinish,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workOrders"] }),
  });
}

export function useUpdateWorkOrder() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: WorkOrderId;
      clientName: string;
      description: string;
      status: WorkOrderStatus;
      estimatedFinish: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.updateWorkOrder(
        vars.id,
        vars.clientName,
        vars.description,
        vars.status,
        vars.estimatedFinish,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["workOrders"] });
      qc.invalidateQueries({ queryKey: ["workOrder", vars.id] });
    },
  });
}

export function useDeleteWorkOrder() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: WorkOrderId) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.deleteWorkOrder(id);
      if (res.__kind__ === "err") throw new Error(res.err);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workOrders"] }),
  });
}

export function useAddFileRecord() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      workOrderId: WorkOrderId;
      file: FileRecord;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.addFileRecord(vars.workOrderId, vars.file);
      if (res.__kind__ === "err") throw new Error(res.err);
    },
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({ queryKey: ["workOrder", vars.workOrderId] }),
  });
}

export function useDeleteFile() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { workOrderId: WorkOrderId; fileId: string }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.deleteFile(vars.workOrderId, vars.fileId);
      if (res.__kind__ === "err") throw new Error(res.err);
    },
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({ queryKey: ["workOrder", vars.workOrderId] }),
  });
}

export function useGetStorageUploadUrl() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (vars: {
      workOrderId: WorkOrderId;
      fileName: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.getStorageUploadUrl(
        vars.workOrderId,
        vars.fileName,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
  });
}

export function useSetAdminPrincipal() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error("Not connected");
      await actor.setAdminPrincipal(principal);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workOrders"] }),
  });
}
