module {
  public type WorkOrderId = Text;

  public type WorkOrderStatus = {
    #Consultation;
    #Approval;
    #WorkInProgress;
    #FinalReview;
    #Completed;
  };

  public type FileCategory = {
    #Contracts;
    #Photos;
    #Invoices;
    #ClientUploads;
  };

  public type FileRecord = {
    id : Text;
    name : Text;
    size : Nat;
    category : FileCategory;
    uploadedAt : Int;
    storageKey : Text;
    uploadedBy : Text;
  };

  public type ActivityEntry = {
    id : Text;
    description : Text;
    timestamp : Int;
    actionType : Text;
  };

  public type WorkOrder = {
    id : WorkOrderId;
    var clientName : Text;
    var projectDescription : Text;
    var status : WorkOrderStatus;
    var estimatedFinishDate : Text;
    var files : [FileRecord];
    var activityLog : [ActivityEntry];
    createdAt : Int;
    var updatedAt : Int;
  };

  // Shared (immutable) snapshot for API responses
  public type WorkOrderView = {
    id : WorkOrderId;
    clientName : Text;
    projectDescription : Text;
    status : WorkOrderStatus;
    estimatedFinishDate : Text;
    files : [FileRecord];
    activityLog : [ActivityEntry];
    createdAt : Int;
    updatedAt : Int;
  };
};
