# builds public/sfx/{wings,chorus,peep}.mp3 from his two recordings.  python3 -I tools/mix_birds.py robin.mp3 swarm.mp3 public/sfx
import sys, subprocess, numpy as np
R = 32000
robin, swarm, out = sys.argv[1:4]
def load(path, a, b, filt, speed=1.0):
    f = f'atrim={a}:{b},{filt},asetrate={int(44100*speed)},aresample={R}'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', 'aresample=44100,' + f, '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def fade(x, i, o):
    x = x.copy(); i, o = int(i*R), int(o*R)
    x[:i] *= np.sin(np.linspace(0, np.pi/2, i))**2; x[-o:] *= np.cos(np.linspace(0, np.pi/2, o))**2
    return x
def place(buf, x, at, gain, pan):  # wraps round the end, so the buffer loops without a seam
    idx = (np.arange(len(x)) + int(at*R)) % len(buf)
    np.add.at(buf[:, 0], idx, x*gain*np.cos((pan+1)*np.pi/4)); np.add.at(buf[:, 1], idx, x*gain*np.sin((pan+1)*np.pi/4))
def save(name, x, rms, loop):
    x = x * (10**(rms/20) / np.sqrt(np.mean(x**2)))
    x = np.tanh(x/.8)*.8  # round off stray peaks
    if loop: x = np.concatenate([x, x[:R//2]])  # spare tail: the player loops inside it, past the mp3 padding
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-b:a', '96k', f'{out}/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)

# birds sit above the voice and instruments: low end cut away, hiss softened
BF, WF = 'highpass=f=2000:p=2,highpass=f=1500,lowpass=f=8500', 'highpass=f=250,lowpass=f=6000'
# wings: the steady middle of the flock, six overlapping copies
w = np.zeros((6*R, 2))
for k, (speed, pan) in enumerate([(1, -.5), (.93, .5), (1.08, -.15), (1.0, .2), (.9, -.7), (1.12, .7)]):
    place(w, fade(load(swarm, 1.0, 4.4, WF, speed), .9, .9), k*1.0 + .13*(k % 2), 1, pan)
save('wings', w, -20, True)
# many robins: the one singer at different pitches, places and times
c = np.zeros((12*R, 2))
for speed, a, b, at, gain, pan in [(1, .9, 8.8, 0, 1, -.35), (1.07, 1.2, 8.6, 3.1, .75, .55), (.93, 2.0, 8.8, 6.4, .8, .15),
                                  (1.13, .9, 6.0, 8.7, .5, -.75), (.98, 3.5, 8.8, 9.9, .6, .8), (1.04, .9, 5.0, 4.9, .5, -.6)]:
    place(c, fade(load(robin, a, b, BF, speed), .5, .9), at, gain, pan)
save('chorus', c, -20, True)
# one small phrase for her shoulder
p = fade(load(robin, .75, 3.1, BF), .12, .8)
save('peep', np.stack([p, p], 1), -20, False)
