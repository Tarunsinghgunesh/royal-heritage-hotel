/**
 * Speaks a natural Hindi announcement using a preferred Hindi Female voice (hi-IN).
 * Falls back gracefully if Web Speech API is unavailable.
 */
export function speakHindiAlert(message: string, enabled = true): void {
  if (!enabled || typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) return;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const speakWithVoice = () => {
      const voices = synth.getVoices();
      const hindiVoices = voices.filter((v) =>
        v.lang.toLowerCase().includes("hi")
      );

      // Prefer known Hindi female voice names across Chrome/Edge/Windows/macOS
      const femalePreferred =
        hindiVoices.find((v) =>
          /swara|lekha|kalpana|heera|google हिन्दी|female|woman|neerja/i.test(
            v.name
          )
        ) ||
        hindiVoices[0] ||
        voices.find((v) => /en-in/i.test(v.lang)) ||
        voices[0];

      const utterance = new SpeechSynthesisUtterance(message);
      if (femalePreferred) {
        utterance.voice = femalePreferred;
        utterance.lang = femalePreferred.lang || "hi-IN";
      } else {
        utterance.lang = "hi-IN";
      }
      utterance.pitch = 1.15;
      utterance.rate = 0.95;
      utterance.volume = 1.0;

      synth.speak(utterance);
    };

    if (synth.getVoices().length === 0) {
      synth.addEventListener("voiceschanged", speakWithVoice, { once: true });
      // Fallback timer in case voiceschanged does not fire
      setTimeout(speakWithVoice, 150);
    } else {
      speakWithVoice();
    }
  } catch {
    // Ignore speech synthesis errors on restricted platforms
  }
}

export function roomNumberToHindi(roomId: string): string {
  const map: Record<string, string> = {
    "101": "एक सौ एक",
    "102": "एक सौ दो",
    "103": "एक सौ तीन",
    "104": "एक सौ चार",
    "105": "एक सौ पांच",
    "106": "एक सौ छह",
    "107": "एक सौ सात",
    "108": "एक सौ आठ",
    "109": "एक सौ नौ",
    "110": "एक सौ दस",
  };
  return map[roomId] || roomId;
}
