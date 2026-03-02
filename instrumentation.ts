export async function register() {
  // Only run in the Node.js runtime (not edge), and only on the server
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const cron = await import("node-cron");

    // Run sync every day at 8:00 AM
    cron.default.schedule("0 8 * * *", async () => {
      console.log("[cron] Running daily account sync...");
      try {
        const baseUrl = `http://localhost:${process.env.PORT ?? 3000}`;
        const res = await fetch(`${baseUrl}/api/accounts/sync`, {
          method: "POST",
        });
        const data = await res.json();
        console.log(`[cron] Sync complete: ${data.syncedItems ?? 0} item(s) synced`);
      } catch (err) {
        console.error("[cron] Sync failed:", err);
      }
    });

    console.log("[cron] Daily sync scheduled at 8:00 AM");
  }
}
