import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Types "../types/work-orders";

module {
  public type WorkOrderId = Types.WorkOrderId;
  public type WorkOrder = Types.WorkOrder;
  public type WorkOrderView = Types.WorkOrderView;
  public type WorkOrderStatus = Types.WorkOrderStatus;
  public type FileRecord = Types.FileRecord;
  public type ActivityEntry = Types.ActivityEntry;

  // Convert a mutable WorkOrder to an immutable WorkOrderView for API responses
  public func toView(wo : WorkOrder) : WorkOrderView {
    {
      id = wo.id;
      clientName = wo.clientName;
      projectDescription = wo.projectDescription;
      status = wo.status;
      estimatedFinishDate = wo.estimatedFinishDate;
      files = wo.files;
      activityLog = wo.activityLog;
      createdAt = wo.createdAt;
      updatedAt = wo.updatedAt;
    };
  };

  // Build a new activity entry
  func makeActivity(id : Text, description : Text, actionType : Text, now : Int) : ActivityEntry {
    { id; description; timestamp = now; actionType };
  };

  public func create(
    orders : Map.Map<WorkOrderId, WorkOrder>,
    id : WorkOrderId,
    clientName : Text,
    description : Text,
    status : WorkOrderStatus,
    estimatedFinish : Text,
    now : Int,
  ) : { #ok; #err : Text } {
    if (orders.containsKey(id)) {
      return #err("Work order with ID '" # id # "' already exists");
    };
    let activityId = id # "-create-" # now.toText();
    let entry = makeActivity(activityId, "Work order created", "created", now);
    let wo : WorkOrder = {
      id;
      var clientName;
      var projectDescription = description;
      var status;
      var estimatedFinishDate = estimatedFinish;
      var files = [];
      var activityLog = [entry];
      createdAt = now;
      var updatedAt = now;
    };
    orders.add(id, wo);
    #ok;
  };

  public func update(
    orders : Map.Map<WorkOrderId, WorkOrder>,
    id : WorkOrderId,
    clientName : Text,
    description : Text,
    status : WorkOrderStatus,
    estimatedFinish : Text,
    now : Int,
  ) : { #ok; #err : Text } {
    switch (orders.get(id)) {
      case null { #err("Work order '" # id # "' not found") };
      case (?wo) {
        let statusChanged = wo.status != status;
        wo.clientName := clientName;
        wo.projectDescription := description;
        wo.status := status;
        wo.estimatedFinishDate := estimatedFinish;
        wo.updatedAt := now;
        if (statusChanged) {
          let activityId = id # "-status-" # now.toText();
          let entry = makeActivity(activityId, "Status updated", "status_change", now);
          wo.activityLog := wo.activityLog.concat([entry]);
        };
        #ok;
      };
    };
  };

  public func delete(
    orders : Map.Map<WorkOrderId, WorkOrder>,
    id : WorkOrderId,
  ) : { #ok; #err : Text } {
    if (not orders.containsKey(id)) {
      return #err("Work order '" # id # "' not found");
    };
    orders.remove(id);
    #ok;
  };

  public func addFile(
    orders : Map.Map<WorkOrderId, WorkOrder>,
    workOrderId : WorkOrderId,
    file : FileRecord,
    now : Int,
  ) : { #ok; #err : Text } {
    switch (orders.get(workOrderId)) {
      case null { #err("Work order '" # workOrderId # "' not found") };
      case (?wo) {
        wo.files := wo.files.concat([file]);
        let activityId = workOrderId # "-file-" # now.toText();
        let entry = makeActivity(activityId, "File uploaded: " # file.name, "file_uploaded", now);
        wo.activityLog := wo.activityLog.concat([entry]);
        wo.updatedAt := now;
        #ok;
      };
    };
  };

  public func deleteFile(
    orders : Map.Map<WorkOrderId, WorkOrder>,
    workOrderId : WorkOrderId,
    fileId : Text,
    now : Int,
  ) : { #ok; #err : Text } {
    switch (orders.get(workOrderId)) {
      case null { #err("Work order '" # workOrderId # "' not found") };
      case (?wo) {
        let filtered = wo.files.filter(func(f : FileRecord) : Bool { f.id != fileId });
        if (filtered.size() == wo.files.size()) {
          return #err("File '" # fileId # "' not found");
        };
        wo.files := filtered;
        wo.updatedAt := now;
        #ok;
      };
    };
  };

  public func get(
    orders : Map.Map<WorkOrderId, WorkOrder>,
    id : WorkOrderId,
  ) : { #ok : WorkOrderView; #err : Text } {
    switch (orders.get(id)) {
      case null { #err("Work order '" # id # "' not found") };
      case (?wo) { #ok(toView(wo)) };
    };
  };

  public func listAll(
    orders : Map.Map<WorkOrderId, WorkOrder>,
  ) : [WorkOrderView] {
    orders.values().map<WorkOrder, WorkOrderView>(func(wo) { toView(wo) }).toArray();
  };
};
