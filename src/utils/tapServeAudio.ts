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

/**
 * Prevents duplicate announcements across 3s polling / multi-tab events.
 * Returns true only once per unique key (e.g. "manager:TS-901:placed").
 */
export function shouldAnnounceOnce(key: string): boolean {
  if (announcedKeys.has(key)) return false;
  announcedKeys.add(key);
  // Keep memory bounded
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
    // Ignore Web Audio errors when blocked by autoplay policy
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

/**
 * Speaks Hindi announcements using a preferred Hindi Female voice (hi-IN).
 */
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
