const launcher = document.getElementById("platform-announcements");
const container = document.getElementById("platform-announcement-root");

if (launcher instanceof HTMLButtonElement && container) {
  launcher.addEventListener("click", async () => {
    launcher.disabled = true;
    try {
      const { openAnnouncements } = await import("./components/PlatformAnnouncements");
      openAnnouncements(launcher, container);
    } catch (error) {
      console.error("Could not open announcements", error);
      launcher.title = "Couldn’t open announcements. Try again.";
    } finally {
      launcher.disabled = false;
    }
  });
}
