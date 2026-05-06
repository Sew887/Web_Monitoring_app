import { useEffect } from "react";
import { toast } from "sonner";

export const useRealtimeUpdates = () => {
  useEffect(() => {
    // Simulate occasional status updates
    const interval = setInterval(() => {
      const events = [
        {
          type: "check",
          monitor: "Main Website",
          message: "Check completed successfully",
          variant: "success" as const,
        },
        {
          type: "check",
          monitor: "API Server",
          message: "Response time: 142ms",
          variant: "default" as const,
        },
      ];

      // 10% chance of showing a notification every 30 seconds
      if (Math.random() < 0.1) {
        const event = events[Math.floor(Math.random() * events.length)];

        if (event.variant === "success") {
          toast.success(`${event.monitor}: ${event.message}`);
        } else {
          toast.info(`${event.monitor}: ${event.message}`);
        }
      }
    }, 30000); // Every 30 seconds

    // Simulate an occasional warning
    const warningInterval = setInterval(() => {
      if (Math.random() < 0.05) {
        toast.warning("Payment Gateway: Response time degraded (1.2s)");
      }
    }, 60000); // Every minute

    return () => {
      clearInterval(interval);
      clearInterval(warningInterval);
    };
  }, []);
};
