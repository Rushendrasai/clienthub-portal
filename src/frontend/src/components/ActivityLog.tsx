import type { ActivityEntry } from "@/backend";
import { formatTimestamp } from "@/types";

interface ActivityLogProps {
  entries: ActivityEntry[];
}

const ACTION_COLORS: Record<string, string> = {
  status_change: "bg-primary",
  file_uploaded: "bg-accent",
  payment: "bg-accent",
  created: "bg-muted-foreground",
};

function getDotColor(actionType: string): string {
  return ACTION_COLORS[actionType] ?? "bg-muted-foreground";
}

export function ActivityLog({ entries }: ActivityLogProps) {
  if (entries.length === 0) {
    return (
      <p
        className="text-xs text-muted-foreground"
        data-ocid="activity_log.empty_state"
      >
        No activity yet.
      </p>
    );
  }

  return (
    <ul className="space-y-4" data-ocid="activity_log.list">
      {entries.map((entry, i) => (
        <li
          key={entry.id}
          className="flex gap-3 items-start"
          data-ocid={`activity_log.item.${i + 1}`}
        >
          <div
            className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${getDotColor(entry.actionType)}`}
          />
          <div className="text-xs leading-tight min-w-0">
            <p className="font-bold text-foreground">{entry.description}</p>
            <p className="text-muted-foreground mt-0.5">
              {formatTimestamp(entry.timestamp)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
