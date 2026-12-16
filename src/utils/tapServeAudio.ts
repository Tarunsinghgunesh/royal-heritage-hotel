"use client";

export type ChimeKind = "manager" | "kitchen" | "waiter" | "success";

let sharedAudioCtx: AudioContext | null = null;
const announcedKeys = new Set<string>();

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockBrowserAudio(): void {
  if (typeof window === "undefined") return;
  try {
    getAudioContext();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  } catch {
    // ignore
  }
}

export async function requestPushPermission(): Promise<
  NotificationPermission | "unsupported"
> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "granted") {
    return "granted";
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function sendBrowserNotification(
  title: string,
  body: string,
  tag?: string
): Promise<void> {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const options: NotificationOptions = {
    body,
    icon: "/icons/icon-192x192.png",
    badge: "/icons/icon-192x192.png",
    tag: tag || `tapserve-${Date.now()}`,
    requireInteraction: false,
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch {
    try {
      new Notification(title, options);
    } catch {
      // ignore notification errors
    }
  }
}

export function stopVoiceAlert(): void {
  if (typeof window === "undefined") return;
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export function shouldAnnounceOnce(key: string): boolean {
  if (announcedKeys.has(key)) return false;
  announcedKeys.add(key);
  if (announcedKeys.size > 300) {
    const first = announcedKeys.values().next().value;
    if (first) announcedKeys.delete(first);
  }
  return true;
}

export function playLuxuryChime(
  kind: ChimeKind = "manager",
  enabled = true
): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notesByKind: Record<ChimeKind, number[]> = {
      manager: [523.25, 659.25, 783.99],
      kitchen: [587.33, 739.99, 880.0],
      waiter: [659.25, 783.99, 1046.5],
      success: [523.25, 659.25, 1046.5],
    };

    const notes = notesByKind[kind];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.45);
    });
  } catch {
    // Ignore Web Audio errors when blocked
  }
}

export function sourceLabelToHindi(label?: string): string {
  if (!label) return "मेहमान";
  if (/^table\s+/i.test(label)) {
    return `टेबल नंबर ${label.replace(/^table\s+/i, "")}`;
  }
  if (/^room\s+/i.test(label)) {
    return `कमरा नंबर ${label.replace(/^room\s+/i, "")}`;
  }
  return label;
}

export function speakTapServeAlert(
  message: string,
  enabled = true,
  chimeKind?: ChimeKind
): void {
  if (!enabled || typeof window === "undefined") return;
  if (chimeKind) {
    playLuxuryChime(chimeKind, enabled);
  }
  if (!("speechSynthesis" in window)) return;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const speak = () => {
      const voices = synth.getVoices();
      const hindiVoices = voices.filter((v) =>
        v.lang.toLowerCase().includes("hi")
      );

      const femaleHindi =
        hindiVoices.find((v) =>
          /swara|lekha|kalpana|heera|neerja|google हिन्दी|female|woman/i.test(
            v.name
          )
        ) ||
        hindiVoices[0] ||
        voices.find((v) =>
          /en-in.*(neerja|heera|veena|raveena|female)/i.test(
            `${v.lang} ${v.name}`
          )
        ) ||
        voices.find((v) => v.lang.toLowerCase().includes("en-in")) ||
        voices[0];

      const utter = new SpeechSynthesisUtterance(message);
      if (femaleHindi) {
        utter.voice = femaleHindi;
        utter.lang = femaleHindi.lang || "hi-IN";
      } else {
        utter.lang = "hi-IN";
      }
      utter.rate = 0.95;
      utter.pitch = 1.16;
      utter.volume = 1.0;
      synth.speak(utter);
    };

    if (synth.getVoices().length === 0) {
      synth.addEventListener("voiceschanged", speak, { once: true });
      setTimeout(speak, 150);
    } else {
      speak();
    }
  } catch {
    // Ignore SpeechSynthesis errors
  }
}

export function triggerStaffAlert(opts: {
  title: string;
  body: string;
  hindiMessage: string;
  chimeKind: ChimeKind;
  soundEnabled: boolean;
  tag?: string;
}): void {
  sendBrowserNotification(opts.title, opts.body, opts.tag);
  speakTapServeAlert(opts.hindiMessage, opts.soundEnabled, opts.chimeKind);
}

export function speakCustomerPaymentGreeting(opts: {
  guestName: string;
  hotelName: string;
  amountFormatted: string;
  soundEnabled?: boolean;
}): void {
  const cleanName = opts.guestName?.trim() || "अतिथि";
  const msg = `नमस्ते ${cleanName} जी! ${opts.hotelName} में आपका हार्दिक धन्यवाद। आपका ${opts.amountFormatted} का पेमेंट सफलतापूर्वक पूरा हो गया है और आपकी रसीद तैयार है। आपका दिन शुभ हो, फिर पधारें!`;
  speakTapServeAlert(msg, opts.soundEnabled ?? true, "success");
}
