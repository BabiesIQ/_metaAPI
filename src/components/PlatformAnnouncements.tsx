import "@/lib/i18n";
import { createRoot, type Root } from "react-dom/client";
import { UpdateChannel } from "./UpdateChannel";

let root: Root | undefined;

export function openAnnouncements(launcher: HTMLButtonElement, container: HTMLElement) {
  const panel = root ??= createRoot(container);
  function close() {
    panel.render(null);
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  launcher.setAttribute("aria-expanded", "true");
  panel.render(<UpdateChannel open onClose={close} />);
}
