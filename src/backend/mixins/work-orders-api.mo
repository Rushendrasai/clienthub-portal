import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Types "../types/work-orders";
import WorkOrderLib "../lib/work-orders";
import Principal "mo:core/Principal";

mixin (
  orders : Map.Map<Types.WorkOrderId, Types.WorkOrder>,
  adminState : { var admin : ?Principal },
) {
  // ── Helpers ──────────────────────────────────────────────────────────────

  func requireAdmin(caller : Principal) {
    switch (adminState.admin) {
      case null { Runtime.trap("No admin set") };
      case (?admin) {
        if (not Principal.equal(caller, admin)) {
          Runtime.trap("Unauthorized: admin only");
        };
      };
    };
  };

  // ── Admin Management ─────────────────────────────────────────────────────

  // First caller becomes admin (self-registration)
  public shared ({ caller }) func setAdminPrincipal() : async () {
    switch (adminState.admin) {
      case null { adminState.admin := ?caller };
      case (?_) { Runtime.trap("Admin already set") };
    };
  };

  public shared query ({ caller }) func isAdmin() : async Bool {
    switch (adminState.admin) {
      case null { false };
      case (?admin) { Principal.equal(caller, admin) };
    };
  };

  // ── Admin API ────────────────────────────────────────────────────────────

  public shared ({ caller }) func createWorkOrder(
    id : Types.WorkOrderId,
    clientName : Text,
    description : Text,
    status : Types.WorkOrderStatus,
    estimatedFinish : Text,
  ) : async { #ok; #err : Text } {
    requireAdmin(caller);
    WorkOrderLib.create(orders, id, clientName, description, status, estimatedFinish, Time.now());
  };

  public shared ({ caller }) func updateWorkOrder(
    id : Types.WorkOrderId,
    clientName : Text,
    description : Text,
    status : Types.WorkOrderStatus,
    estimatedFinish : Text,
  ) : async { #ok; #err : Text } {
    requireAdmin(caller);
    WorkOrderLib.update(orders, id, clientName, description, status, estimatedFinish, Time.now());
  };

  public shared ({ caller }) func deleteWorkOrder(
    id : Types.WorkOrderId,
  ) : async { #ok; #err : Text } {
    requireAdmin(caller);
    WorkOrderLib.delete(orders, id);
  };

  public shared ({ caller }) func addFileRecord(
    workOrderId : Types.WorkOrderId,
    file : Types.FileRecord,
  ) : async { #ok; #err : Text } {
    requireAdmin(caller);
    WorkOrderLib.addFile(orders, workOrderId, file, Time.now());
  };

  public shared ({ caller }) func deleteFile(
    workOrderId : Types.WorkOrderId,
    fileId : Text,
  ) : async { #ok; #err : Text } {
    requireAdmin(caller);
    WorkOrderLib.deleteFile(orders, workOrderId, fileId, Time.now());
  };

  // ── Public API ───────────────────────────────────────────────────────────

  public shared query func getWorkOrder(
    id : Types.WorkOrderId,
  ) : async { #ok : Types.WorkOrderView; #err : Text } {
    WorkOrderLib.get(orders, id);
  };

  public shared ({ caller }) func listWorkOrders() : async [Types.WorkOrderView] {
    requireAdmin(caller);
    WorkOrderLib.listAll(orders);
  };
};
