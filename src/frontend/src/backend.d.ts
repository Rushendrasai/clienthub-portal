import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type WorkOrderId = string;
export interface FileRecord {
    id: string;
    name: string;
    size: bigint;
    storageKey: string;
    category: FileCategory;
    uploadedAt: bigint;
    uploadedBy: string;
}
export interface WorkOrderView {
    id: WorkOrderId;
    files: Array<FileRecord>;
    status: WorkOrderStatus;
    estimatedFinishDate: string;
    clientName: string;
    projectDescription: string;
    createdAt: bigint;
    activityLog: Array<ActivityEntry>;
    updatedAt: bigint;
}
export interface ActivityEntry {
    id: string;
    actionType: string;
    description: string;
    timestamp: bigint;
}
export enum FileCategory {
    Contracts = "Contracts",
    Photos = "Photos",
    ClientUploads = "ClientUploads",
    Invoices = "Invoices"
}
export enum WorkOrderStatus {
    FinalReview = "FinalReview",
    WorkInProgress = "WorkInProgress",
    Approval = "Approval",
    Consultation = "Consultation",
    Completed = "Completed"
}
export interface backendInterface {
    addFileRecord(workOrderId: WorkOrderId, file: FileRecord): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createWorkOrder(id: WorkOrderId, clientName: string, description: string, status: WorkOrderStatus, estimatedFinish: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteFile(workOrderId: WorkOrderId, fileId: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteWorkOrder(id: WorkOrderId): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getWorkOrder(id: WorkOrderId): Promise<{
        __kind__: "ok";
        ok: WorkOrderView;
    } | {
        __kind__: "err";
        err: string;
    }>;
    isAdmin(): Promise<boolean>;
    listWorkOrders(): Promise<Array<WorkOrderView>>;
    setAdminPrincipal(): Promise<void>;
    updateWorkOrder(id: WorkOrderId, clientName: string, description: string, status: WorkOrderStatus, estimatedFinish: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
}
