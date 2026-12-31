#!/usr/bin/env python3
# The ride-start music, written for this gift (original, nothing sampled): sleigh bells, a sparse music box
# and one soft bass note a bar. A major, so it hands over to the song at the museum.
# python3 tools/make_music.py  ->  public/sfx/ride.mp3   (a loop: the file is the tune plus 1 s of its own start)
import numpy as np, subprocess, wave, os, tempfile
from scipy.signal import butter, sosfilt, fftconvolve

SR, BPM = 32000, 92
BEAT = 60 / BPM
rng = np.random.default_rng(7)
BARS = 16
N = int(BARS * 4 * BEAT * SR)
TAIL = SR * 4
L, R = np.zeros(N + TAIL), np.zeros(N + TAIL)

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def filt(x, lo=None, hi=None):
    if lo and hi: sos = butter(2, [lo, hi], 'bandpass', fs=SR, output='sos')
    elif lo: sos = butter(2, lo, 'highpass', fs=SR, output='sos')
    else: sos = butter(2, hi, 'lowpass', fs=SR, output='sos')
    return sosfilt(sos, x)
def put(x, beat, vol, pan=0):
    i = int(beat * BEAT * SR); j = min(len(L), i + len(x))
    L[i:j] += x[:j - i] * vol * np.cos((pan + 1) * np.pi / 4); R[i:j] += x[:j - i] * vol * np.sin((pan + 1) * np.pi / 4)
def tt(secs): return np.arange(int(secs * SR)) / SR

def celesta(m, secs=2.2):
    t = tt(secs); f = hz(m)
    x = np.sin(2*np.pi*f*t) * np.exp(-t*2.4) + .35*np.sin(2*np.pi*f*2*t) * np.exp(-t*4) + .12*np.sin(2*np.pi*f*3.98*t) * np.exp(-t*9) + .05*np.sin(2*np.pi*f*6.8*t) * np.exp(-t*22)
    return x * np.minimum(1, t / .006)
def strings(ms, secs):
    t = tt(secs + .9); x = np.zeros_like(t)
    for m in ms:
        for det in (-.11, 0, .09):
            f = hz(m + det); vib = 1 + .0025*np.sin(2*np.pi*(4.6 + det*3)*t + det*40)
            ph = np.cumsum(f * vib) / SR
            x += sum(np.sin(2*np.pi*k*ph + k*det*20) / k**1.4 for k in range(1, 7))
    env = np.minimum(1, t / .7) * np.clip((secs + .9 - t) / .9, 0, 1)
    return filt(x, hi=1900) * env / (len(ms) * 3)
def pluck(m, secs=.9):
    t = tt(secs); f = hz(m)
    x = sum(np.sin(2*np.pi*f*k*t) * np.exp(-t*(3.5 + k*2.2)) / k for k in range(1, 6))
    return x * np.minimum(1, t / .008)
def bells():
    t = tt(.22); x = filt(rng.standard_normal(len(t)), 5200, 11000) * np.exp(-t*26)
    for f in (5230, 6110, 7420, 8350): x += .16*np.sin(2*np.pi*f*t + rng.random()*6) * np.exp(-t*20)
    return x
def brush(secs=.09):
    t = tt(secs); return filt(rng.standard_normal(len(t)), 500, 2600) * np.sin(np.pi*t/secs)**2

A, B, Cs, D, E, Fs, Gs = 69, 71, 73, 74, 76, 78, 80   # around the middle A
CH = {'A': (45, [57, 61, 64]), 'E/G#': (44, [56, 59, 64]), 'F#m': (42, [57, 61, 66]), 'D': (38, [57, 62, 66]),
      'E': (40, [56, 59, 64]), 'Bm': (47, [59, 62, 66]), 'A/C#': (49, [57, 61, 64])}
bars = ['A', 'E/G#', 'F#m', 'D', 'A', 'E', 'D', 'A', 'D', 'A/C#', 'Bm', 'E', 'F#m', 'D', 'E', 'A']
# the tune: (note or None, beats) per bar
tune = [
    [(E,1),(A+0,.5),(B,.5),(Cs,1.5),(B,.5)],   [(B,1),(Gs-12,1),(E,2)],
    [(A,1),(Cs,.5),(E,.5),(Fs,1.5),(E,.5)],    [(D,1),(Fs,1),(E,2)],
    [(E,1),(A+12,1.5),(Gs,.5),(Fs,1)],         [(E,1.5),(D,.5),(B,2)],
    [(D,.5),(E,.5),(Fs,1),(D,1),(B,1)],        [(A,3),(None,1)],
    [(Fs,1),(Fs,.5),(Gs,.5),(A+12,1.5),(Fs,.5)], [(E,1),(Cs,1),(A,2)],
    [(D,1),(D,.5),(E,.5),(Fs,1.5),(D,.5)],     [(E,1),(Gs,1),(B+12,2)],
    [(Cs+12,1.5),(B+12,.5),(A+12,1),(Fs,1)],   [(Fs,1),(A+12,1),(D+12,2)],
    [(Cs+12,1),(B+12,1),(Gs,1),(E,1)],         [(A+12,3),(None,1)],
]
for bar, (name, notes) in enumerate(zip(bars, tune)):
    b0 = bar * 4; root, chord = CH[name]; second = bar >= 8
    # minimal on purpose: the museum's song has to feel like an arrival
    put(pluck(root, 1.6), b0, .07, -.12)
    for k in (1, 3):   # sleigh bells on the off beats, a pair each time
        put(bells(), b0 + k, .06, .3); put(bells(), b0 + k + .18, .025, -.3)
    if bar % 8 < 4:    # the music box speaks for four bars, then leaves four to the bells
        at = b0
        for m, d in notes:
            if m is not None: put(celesta(m + 12, 1.8), at + rng.random() * .012, .13, -.08)
            at += d
    else:
        put(celesta(chord[2] + 24, 1.6), b0 + 2.5, .045, .4)

# a small warm room
def room(x, seed):
    g = np.random.default_rng(seed); t = tt(1.8); ir = filt(g.standard_normal(len(t)), 200, 4500) * np.exp(-t*3.2); ir[:int(.012*SR)] = 0
    ir /= np.sqrt((ir**2).sum()); return x + .32 * fftconvolve(x, ir)[:len(x)]
L, R = room(L, 1), room(R, 2)
def wrap(x):   # the ring-out of the last bar lands on the first: no seam
    y = x[:N].copy(); y[:TAIL] += x[N:N + TAIL]; return y
L, R = wrap(filt(L, lo=45)), wrap(filt(R, lo=45))
peak = max(np.abs(L).max(), np.abs(R).max()); L, R = L * .6 / peak, R * .6 / peak
pad = SR
out = np.stack([np.r_[L, L[:pad]], np.r_[R, R[:pad]]], 1)
tmp = os.path.join(tempfile.mkdtemp(), 'ride.wav')
with wave.open(tmp, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'sfx', 'ride.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '112k', dst], check=True)
print('loop', round(N / SR, 3), 's  rms', round(float(np.sqrt((out**2).mean())), 3), ' size', os.path.getsize(dst) // 1024, 'KB')
