import type { backendInterface, WorkOrderView, WorkOrderStatus, FileCategory } from "../backend";

const sampleWorkOrder: WorkOrderView = {
  id: "WO-44920",
  clientName: "Smith Residence",
  projectDescription: "Kitchen renovation and flooring installation",
  status: "WorkInProgress" as unknown as WorkOrderStatus,
  estimatedFinishDate: "May 24, 2026",
  createdAt: BigInt(1746000000000),
  updatedAt: BigInt(1746800000000),
  files: [
    {
      id: "f1",
      name: "Final_Contract_V2.pdf",
      size: BigInt(2400000),
      storageKey: "contracts/Final_Contract_V2.pdf",
      category: "Contracts" as unknown as FileCategory,
      uploadedAt: BigInt(1746000000000),
      uploadedBy: "admin",
    },
    {
      id: "f2",
      name: "Site_Initial_Photos.zip",
      size: BigInt(45000000),
      storageKey: "photos/Site_Initial_Photos.zip",
      category: "Photos" as unknown as FileCategory,
      uploadedAt: BigInt(1746200000000),
      uploadedBy: "admin",
    },
  ],
  activityLog: [
    {
      id: "a1",
      actionType: "payment",
      description: "Payment Received",
      timestamp: BigInt(1746700000000),
    },
    {
      id: "a2",
      actionType: "status_change",
      description: "Status Changed: Installation",
      timestamp: BigInt(1746500000000),
    },
  ],
};

export const mockBackend: backendInterface = {
  addFileRecord: async () => ({ __kind__: "ok", ok: null }),
  createWorkOrder: async () => ({ __kind__: "ok", ok: null }),
  deleteFile: async () => ({ __kind__: "ok", ok: null }),
  deleteWorkOrder: async () => ({ __kind__: "ok", ok: null }),
  getStorageUploadUrl: async () => ({ __kind__: "ok", ok: "https://example.com/upload" }),
  getWorkOrder: async (id: string) => {
    if (id === "WO-44920" || id === "44920") {
      return { __kind__: "ok", ok: sampleWorkOrder };
    }
    return { __kind__: "err", err: "Work order not found" };
  },
  listWorkOrders: async () => [sampleWorkOrder],
  setAdminPrincipal: async () => undefined,
  updateWorkOrder: async () => ({ __kind__: "ok", ok: null }),
};
