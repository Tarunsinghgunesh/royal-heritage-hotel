"use client";

export type ChimeKind = "manager" | "kitchen" | "waiter" | "success";

let sharedAudioCtx: AudioContext | null = null;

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

export function playLuxuryChime(kind: ChimeKind = "manager", enabled = true): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notesByKind: Record<ChimeKind, number[]> = {
      manager: [523.25, 659.25, 783.99], // C5 - E5 - G5
      kitchen: [587.33, 739.99, 880.0], // D5 - F#5 - A5
      waiter: [659.25, 783.99, 1046.5], // E5 - G5 - C6
      success: [523.25, 659.25, 1046.5], // C5 - E5 - C6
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
      const preferred =
        voices.find((v) =>
          /en-in|google.*english|samantha|victoria|swara|zira/i.test(
            `${v.lang} ${v.name}`
          )
        ) || voices[0];

      const utter = new SpeechSynthesisUtterance(message);
      if (preferred) {
        utter.voice = preferred;
        utter.lang = preferred.lang || "en-IN";
      } else {
        utter.lang = "en-IN";
      }
      utter.rate = 0.98;
      utter.pitch = 1.05;
      utter.volume = 0.95;
      synth.speak(utter);
    };

    if (synth.getVoices().length === 0) {
      synth.addEventListener("voiceschanged", speak, { once: true });
      setTimeout(speak, 120);
    } else {
      speak();
    }
  } catch {
    // Ignore SpeechSynthesis errors
  }
}
