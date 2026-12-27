import type { PluginSettings } from "../excel/settingsStore";
import { setActiveLanguage, t } from "../i18n";
import type { PdfSheetSnapshot, PdfStudioSnapshotsBundle } from "../pdf";
import { PdfStudioController } from "./pdfStudioController";

export const PDF_STUDIO_PAYLOAD_KEY = "excel-chord-diagrams:pdf-studio-payload:v1";
const PDF_STUDIO_CAPTURE_KEY = "excel-chord-diagrams:pdf-studio-capture:v1";

export interface PdfStudioPayload {
  snapshots: PdfStudioSnapshotsBundle;
  settings: PluginSettings;
  activeLanguage?: string;
}

let lastHandledRequestId = "";
let controller: PdfStudioController | null = null;

function handleIncomingCaptureMessage(rawJson: string): void {
  if (!controller) return;
  try {
    const msg = JSON.parse(rawJson) as {
      type?: string;
      requestId?: string;
      snapshot?: PdfSheetSnapshot;
      error?: string;
    };
    if (!msg.requestId || msg.requestId === lastHandledRequestId) return;
    if (msg.type === "captured_range" && msg.snapshot) {
      lastHandledRequestId = msg.requestId;
      controller.addRangeSnapshot(msg.snapshot, true);
    } else if (msg.type === "captured_range_error" && msg.error) {
      lastHandledRequestId = msg.requestId;
      controller.showStatus(msg.error, "err");
    }
  } catch {
    // Ignore unrelated messages
  }
}

window.addEventListener("storage", (ev) => {
  if (ev.key === PDF_STUDIO_CAPTURE_KEY && ev.newValue) {
    handleIncomingCaptureMessage(ev.newValue);
  }
});

async function initStudio(): Promise<void> {
  const mount = document.getElementById("pdf-studio-root");
  if (!mount) return;

  let loaded: PdfStudioPayload | null = null;
  try {
    const raw = window.localStorage.getItem(PDF_STUDIO_PAYLOAD_KEY);
    if (raw) loaded = JSON.parse(raw) as PdfStudioPayload;
  } catch {
    loaded = null;
  }

  const langCode = loaded?.activeLanguage || "uk";
  await setActiveLanguage(langCode);

  const isOfficeDialog =
    typeof Office !== "undefined" && typeof Office.context?.ui?.messageParent === "function";

  controller = new PdfStudioController(mount, {
    embedded: false,
    onOptionsChanged: (pdfOptions) => {
      try {
        if (typeof Office !== "undefined" && Office.context?.ui?.messageParent) {
          Office.context.ui.messageParent(
            JSON.stringify({ type: "pdf_options_updated", pdfOptions })
          );
        }
      } catch {
        // Outside Office dialog
      }
    },
    requestRangeCapture: isOfficeDialog
      ? (captureKind) => {
          const requestId = `cap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
          controller?.showStatus(t("studio.captureSent"), "warn");
          Office.context.ui.messageParent(
            JSON.stringify({ type: "capture_range", captureKind, requestId })
          );
          return null;
        }
      : undefined,
  });

  if (loaded?.snapshots && loaded?.settings) {
    controller.loadFromSnapshotsBundle(loaded.snapshots, loaded.settings);
  } else {
    controller.loadDemoRanges();
  }

  // Register Office DialogApi 1.2 parent message listener when inside Excel
  try {
    if (typeof Office !== "undefined" && Office.context?.ui?.addHandlerAsync) {
      Office.context.ui.addHandlerAsync(
        Office.EventType.DialogParentMessageReceived,
        (arg: { message?: string }) => {
          if (arg && typeof arg.message === "string") {
            handleIncomingCaptureMessage(arg.message);
          }
        }
      );
    }
  } catch {
    // Fallback to localStorage storage event already registered above
  }
}

if (typeof Office !== "undefined" && Office.onReady) {
  Office.onReady(() => void initStudio());
} else {
  void initStudio();
}
