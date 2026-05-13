import Map "mo:core/Map";
import Types "types/work-orders";
import WorkOrdersMixin "mixins/work-orders-api";

actor {
  let orders = Map.empty<Types.WorkOrderId, Types.WorkOrder>();
  let adminState = { var admin : ?Principal = null };

  include WorkOrdersMixin(orders, adminState);
};
