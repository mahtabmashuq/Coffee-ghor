"""Makes assets/sounds/timer_ring.wav, the sound of a finished timer. Plain Python, nothing to install:

    python3 scripts/ring.py

Three struck bars going up, three times over. It lasts 11.4 s because one ring is easy to miss from the next room,
and iPhone plays a notification sound for at most 30 s.
"""
import math
import struct
import wave
from pathlib import Path

RATE = 22050
NOTES = [(0.0, 880.0), (0.32, 1108.73), (0.64, 1318.51)]  # A5, C sharp 6, E6
BAR = [(1.0, 1.0, 0.314), (2.756, 0.445, 0.162), (5.404, 0.195, 0.109)]  # how a free bar rings: times the note, loudness, seconds to fade
STARTS = [0.0, 4.4, 8.8]
CHIME, ATTACK, LOUDEST = 2.6, 0.002, 0.92


def chime(t: float) -> float:
    total = 0.0
    for start, note in NOTES:
        s = t - start
        if s >= 0:
            total += min(1.0, s / ATTACK) * sum(loud * math.exp(-s / fade) * math.sin(2 * math.pi * note * times * s) for times, loud, fade in BAR)
    return total * min(1.0, (CHIME - t) / 0.1)  # ends on silence, not on a click


one = [chime(i / RATE) for i in range(round(CHIME * RATE))]
sound = [0.0] * round((STARTS[-1] + CHIME) * RATE)
for start in STARTS:
    at = round(start * RATE)
    sound[at:at + len(one)] = one
gain = LOUDEST * 32767 / max(abs(x) for x in one)

out = Path(__file__).resolve().parent.parent / "assets" / "sounds" / "timer_ring.wav"
with wave.open(str(out), "wb") as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes(b"".join(struct.pack("<h", round(x * gain)) for x in sound))
print(f"{out}: {len(sound) / RATE:.1f} s, {out.stat().st_size // 1024} KB")
