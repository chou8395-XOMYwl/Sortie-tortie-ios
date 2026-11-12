"""Render our original Pantry Parade score as an offline, loopable PCM WAV.
No third-party samples or tools. Rerun this script to reproduce src/pantry-parade.wav.
"""
from array import array
from pathlib import Path
import math
import sys
import wave

RATE = 22050
STEP = 60 / 104 / 2
LENGTH = round(64 * STEP * RATE)
track = array('d', [0.0]) * LENGTH
chords = [[48, 64, 67], [45, 60, 64], [41, 60, 65], [43, 59, 64]]
melody = [
    [76,79,81,None,79,76,74,72], [72,76,79,None,76,74,72,None],
    [77,81,79,77,76,None,72,74], [74,79,76,None,74,71,72,None],
    [79,84,83,81,79,None,76,79], [81,79,76,72,76,None,74,72],
    [77,79,81,None,79,77,76,74], [74,76,79,74,71,None,72,None],
]

def note(midi, start, duration, gain, mallet=False):
    hz = 440 * 2 ** ((midi - 69) / 12)
    offset = round(start * RATE)
    for i in range(round(duration * RATE)):
        t = i / RATE
        attack = min(1, t / .008)
        release = min(1, (duration - t) / .03)
        env = attack * release * math.exp(-4.5 * t / duration)
        tone = math.sin(2 * math.pi * hz * t)
        if mallet:
            tone += .22 * math.sin(2 * math.pi * hz * 3 * t) * math.exp(-18 * t)
        track[(offset + i) % LENGTH] += gain * tone * env

for step in range(64):
    bar, beat = divmod(step, 8)
    start = step * STEP
    chord = chords[bar % 4]
    if melody[bar][beat] is not None:
        note(melody[bar][beat], start, .38, .16, True)
    if beat in (0, 4):
        note(chord[0], start, .45, .14)
    if beat in (2, 6):
        note(chord[1], start, .20, .045, True)
        note(chord[2], start + .025, .20, .04)
    if beat % 2 == 0:
        note(36 if beat == 0 else 43, start, .07, .09)

peak = max(abs(x) for x in track)
# Moderate level without relying on programmatic volume, which iOS may ignore.
scale = .50 / peak
pcm = array('h', (round(x * scale * 32767) for x in track))
if sys.byteorder != 'little':
    pcm.byteswap()
output = Path(__file__).resolve().parents[1] / 'src/pantry-parade.wav'
with wave.open(str(output), 'wb') as out:
    out.setparams((1, 2, RATE, LENGTH, 'NONE', 'not compressed'))
    out.writeframes(pcm.tobytes())
rms = math.sqrt(sum((x * scale) ** 2 for x in track) / LENGTH)
print(f'Original music: {LENGTH / RATE:.2f}s, peak={peak * scale:.3f}, RMS={rms:.3f}, {output.stat().st_size} bytes')
