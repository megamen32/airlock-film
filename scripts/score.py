#!/usr/bin/env python3
"""Synthesized film score for the Airlock film (150 s, 48 kHz stereo 16-bit).
Run: python3 scripts/score.py   ->  public/audio/score.wav, out/score.png
Deterministic (seeded). Cue sheet: docs/SCREENPLAY-v6.md."""
import os, sys
import numpy as np
from scipy import signal, io
from scipy.io import wavfile

SR = 48000
DUR = 150.0
N = int(SR * DUR)
FPS = 30
rng = np.random.default_rng(1729)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# stems: dry L/R and reverb send L/R
dry = np.zeros((2, N), np.float32)
wet = np.zeros((2, N), np.float32)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def place(sig, t0, pan=0.0, send=0.3, gain=1.0):
    """Add mono sig at t0 seconds; equal-power pan -1..1; send = amount into reverb."""
    i0 = int(round(t0 * SR))
    if i0 >= N or i0 + len(sig) <= 0:
        return
    s0 = max(0, -i0)
    i1 = min(N, i0 + len(sig))
    seg = sig[s0:s0 + (i1 - max(i0, 0))].astype(np.float32) * gain
    a = (pan + 1) * np.pi / 4
    l, r = np.cos(a), np.sin(a)
    j = max(i0, 0)
    dry[0, j:i1] += seg * l
    dry[1, j:i1] += seg * r
    wet[0, j:i1] += seg * l * send
    wet[1, j:i1] += seg * r * send


def tt(d):
    return np.arange(int(d * SR)) / SR


def bandpass_noise(n, lo, hi, order=2):
    x = rng.standard_normal(n)
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def svf_bp(x, fc, q):
    """State-variable bandpass with time-varying cutoff fc (array)."""
    f = 2 * np.sin(np.pi * np.minimum(fc, SR * 0.4) / SR)
    out = np.empty_like(x)
    lo = bp = 0.0
    qi = 1.0 / q
    for i in range(len(x)):
        hp = x[i] - lo - qi * bp
        bp += f[i] * hp
        lo += f[i] * bp
        out[i] = bp
    return out


# ---------------------------------------------------------------- organ
RANKS = [  # (octave multiple, level, harmonic weights)
    (0.5, 0.55, [1.0, 0.45, 0.18, 0.08]),            # 16'
    (1.0, 1.00, [1.0, 0.55, 0.38, 0.22, 0.14, 0.09, 0.05]),  # 8'
    (2.0, 0.50, [1.0, 0.40, 0.2, 0.1]),              # 4'
    (4.0, 0.14, [1.0, 0.3]),                         # 2'
]


def organ_note(f, att, hold, rel, bright=1.0, ranks_on=(1, 1, 1, 1), seed=0):
    d = att + hold + rel
    t = tt(d)
    r = np.random.default_rng(seed + int(f * 10))
    trem_f = 5.3 + r.uniform(-0.2, 0.2)
    trem = 1 + 0.035 * np.sin(2 * np.pi * trem_f * t + r.uniform(0, 6.28))
    vib = 1 + 0.0007 * np.sin(2 * np.pi * (trem_f * 0.93) * t)
    out = np.zeros_like(t)
    for (mult, lvl, hw), on in zip(RANKS, ranks_on):
        if not on:
            continue
        for cents in (-4.0, +4.0):
            ff = f * mult * 2 ** (cents / 1200)
            ph = 2 * np.pi * np.cumsum(ff * vib) / SR + r.uniform(0, 6.28)
            for h, w in enumerate(hw, 1):
                if ff * h > 9000:
                    break
                wgt = w * (bright ** (h - 1))
                out += lvl * wgt * np.sin(h * ph) * 0.5
    env = np.ones_like(t)
    ia = int(att * SR)
    if ia:
        env[:ia] = np.sin(0.5 * np.pi * np.linspace(0, 1, ia, endpoint=False)) ** 2
    ir = int(rel * SR)
    if ir:
        env[-ir:] = np.cos(0.5 * np.pi * np.linspace(0, 1, ir, endpoint=False)) ** 2
    out *= env * trem
    # air: gentle lowpass keeping it warm
    sos = signal.butter(2, 6500, 'low', fs=SR, output='sos')
    return signal.sosfilt(sos, out).astype(np.float32)


def chord(t0, notes, att, hold, rel, amp, bright=1.0, send=0.55, spread=0.5, stagger=0.0, ranks_on=(1, 1, 1, 1)):
    for k, m in enumerate(notes):
        pan = spread * np.sin(k * 2.399)
        ts = t0 + stagger * k
        a = max(att - stagger * k, 0.3)
        # lower notes carry more weight
        g = amp * (1.0 if m < 48 else 0.8)
        place(organ_note(mtof(m), a, hold - 0, rel, bright, ranks_on, seed=k), ts, pan, send, g)


# ---------------------------------------------------------------- one-shots
def boom(t0, amp=1.0, f0=60.0, f1=30.0, sweep=0.35, decay=1.1, length=3.2):
    t = tt(length)
    f = f1 + (f0 - f1) * np.exp(-t / sweep)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t / decay) * np.minimum(1, t / 0.004)
    s = np.sin(ph) * env + 0.25 * np.sin(2 * ph) * np.exp(-t / 0.4) * env
    click = bandpass_noise(len(t), 60, 900) * np.exp(-t / 0.012)
    s += 0.35 * click
    place(s, t0, 0, 0.25, amp)


def tick(t0, amp=1.0, tock=False, pan=0.0):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    fc = (1600, 3200) if tock else (2400, 5200)
    s = bandpass_noise(n, *fc) * np.exp(-t / 0.004)
    s += 0.5 * np.sin(2 * np.pi * (780 if tock else 1180) * t) * np.exp(-t / 0.018)
    place(s, t0, pan, 0.18, amp * 0.35)


def key_click(t0, amp=1.0, low=False, pan=0.0):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    if low:
        s = bandpass_noise(n, 300, 2200) * np.exp(-t / 0.012) + 0.6 * np.sin(2 * np.pi * 160 * t) * np.exp(-t / 0.02)
    else:
        s = bandpass_noise(n, 1800, 6500) * np.exp(-t / 0.005) + 0.3 * bandpass_noise(n, 400, 1200) * np.exp(-t / 0.012)
    place(s, t0, pan, 0.12, amp * 0.5)


def ping(t0, f, amp=1.0, pan=0.0, decay=1.4):
    d = decay * 3
    t = tt(d)
    s = np.zeros_like(t)
    for ratio, w, dm in [(1, 1.0, 1.0), (2.756, 0.35, 0.45), (5.404, 0.18, 0.25), (8.933, 0.08, 0.12)]:
        s += w * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t / (decay * dm))
    s *= np.minimum(1, t / 0.002)
    place(s, t0, pan, 0.6, amp * 0.22)


def latch(t0, amp=1.0, pan=0.0):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    s = bandpass_noise(n, 900, 4200) * np.exp(-t / 0.006)
    s += 0.8 * np.sin(2 * np.pi * 240 * t) * np.exp(-t / 0.02)
    s += 0.4 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.008)
    place(s, t0, pan, 0.25, amp * 0.4)


def whoosh(t0, dur, f0, f1, amp, peak=0.45, pan=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    fc = f0 * (f1 / f0) ** (t / dur)
    s = svf_bp(x, fc, 1.6)
    s /= np.max(np.abs(s)) + 1e-9
    u = t / dur
    env = np.where(u < peak, (u / peak) ** 2, np.cos(0.5 * np.pi * (u - peak) / (1 - peak)) ** 2)
    place(s * env, t0, pan, 0.4, amp)


def riser(t0, dur, amp):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    fc = 300 * (9000 / 300) ** ((t / dur) ** 1.3)
    s = svf_bp(x, fc, 2.2)
    s /= np.max(np.abs(s)) + 1e-9
    env = (t / dur) ** 2.2
    env[-int(0.06 * SR):] *= np.linspace(1, 0, int(0.06 * SR))
    place(s * env, t0, 0, 0.35, amp)
    # rising tone with stacked partials, pitch glides up two octaves
    f = 110 * 2 ** (3 * (t / dur) ** 1.5)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    tenv = (t / dur) ** 2.0
    tenv[-int(0.06 * SR):] *= np.linspace(1, 0, int(0.06 * SR))
    place(tone * tenv, t0, 0, 0.45, amp * 0.28)


# ---------------------------------------------------------------- cues
A_MIN_PENT = [81, 84, 86, 88, 91, 93, 96]  # A5 C6 D6 E6 G6 A6 C7


# Low-register beds leave the centre of the stereo field free for narration.
for start, notes, hold in [(0,[38,45,52],21), (24,[36,43,50],21),
                           (50,[32,39,45,46],4), (73,[38,45,52],14),
                           (91,[36,43,50],12), (108,[38,45,52],21)]:
    chord(start, notes, 4, hold, 4, .28, .48, ranks_on=(1,1,0,0))
chord(54,[29,36,42],8,1,2,.36,.45)
for i, frame in enumerate([120,180,240,330,360,420,460,500,520,556,596,630,660,700]):
    ping(frame/FPS, mtof([74,78,81][i%3]), .52, decay=.65)
for frame in range(1260,1440,4):
    key_click(frame/FPS,.75,pan=.28)
riser(67,3,.34)
chord(70,[26,38,45,50,57,62],.35,2.3,5,.66,.72)
boom(70,.92)
for i,ch in enumerate('Что не так с автомобилем? Подготовь отчёт'):
    key_click((2570+2*i)/FPS,.72,low=ch==' ')
whoosh(2668/FPS,.6,280,3600,.44)
ping(2690/FPS,mtof(86),.92)
t=108
k=0
while t<134:
    u=(t-108)/26
    boom(t,.16+.20*u,68,44,.12,.25,.8)
    ping(t,mtof(A_MIN_PENT[k%7]),.35+.25*u,pan=.55*np.sin(k*2.4),decay=.65)
    t+=1.65-1.25*u
    k+=1
chord(133,[33,40,45],4,.8,1,.32,.5)
chord(138,[26,38,45,50,54,62,69],.45,3.8,7,.68,.77)
boom(138,.52)

# ---------------------------------------------------------------- reverb
def make_ir(seed, tail=5.2, pre=0.02):
    r = np.random.default_rng(seed)
    n = int((tail + pre) * SR)
    t = np.arange(n) / SR
    x = r.standard_normal(n)
    env = np.exp(-6.9 * np.maximum(t - pre, 0) / tail)  # -60 dB at tail
    env[t < pre] = 0
    env *= np.minimum(1, (t - pre) / 0.03).clip(0)
    ir = x * env
    # darker as it decays: blend lowpassed copy
    lp = signal.sosfilt(signal.butter(2, 2200, 'low', fs=SR, output='sos'), ir)
    mixk = np.clip(t / tail, 0, 1)
    ir = ir * (1 - mixk) * 0.6 + lp * (0.4 + 0.6 * mixk)
    return ir / np.sqrt(np.sum(ir ** 2))


irL, irR = make_ir(11), make_ir(23)
hp = signal.butter(2, 120, 'high', fs=SR, output='sos')  # keep sub out of reverb
wetL = signal.sosfilt(hp, wet[0])
wetR = signal.sosfilt(hp, wet[1])
rev = np.stack([signal.fftconvolve(wetL, irL)[:N], signal.fftconvolve(wetR, irR)[:N]]).astype(np.float32)
# cross-feed for width stability
mix = dry + rev * 0.55

# Silence between the question and the ring, with 25 ms ramps.
g = np.ones(N, np.float32)
a, b = 65 * SR, 67 * SR
rmp = int(0.025 * SR)
g[a:b] = 0
g[a - rmp:a] = np.linspace(1, 0, rmp)
g[b:b + rmp] = np.linspace(0, 1, rmp)
mix *= g

# Master high-pass and final five-second fade.
mix = signal.sosfilt(signal.butter(2, 22, 'high', fs=SR, output='sos'), mix, axis=1)
fa = int(145 * SR)
fade = np.ones(N, np.float32)
fade[fa:] = np.cos(0.5 * np.pi * np.linspace(0, 1, N - fa)) ** 2
mix *= fade
mix[:, -int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
mix[:, :int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))

# ---------------------------------------------------------------- loudness / limiting
import pyloudnorm as pyln
meter = pyln.Meter(SR)


def lufs(x):
    return meter.integrated_loudness(x.T.astype(np.float64))


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1, axis=1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


TARGET = -16.0
out = mix.copy()
base = mix.copy()
pre = TARGET + 1.2  # compensate limiter/true-peak loss
for _ in range(8):
    out = base * 10 ** ((pre - lufs(base)) / 20)
    thr = 0.70
    out = np.where(np.abs(out) > thr, np.sign(out) * (thr + (1 - thr) * np.tanh((np.abs(out) - thr) / (1 - thr))), out)
    tp = true_peak_db(out)
    if tp > -1.2:
        out *= 10 ** ((-1.2 - tp) / 20)
    err = lufs(out) - TARGET
    if abs(err) < 0.15:
        break
    pre -= err
out[:, -1] = 0
final_lufs, final_tp = lufs(out), true_peak_db(out)

pcm = np.clip(out.T * 32767, -32768, 32767).astype(np.int16)
os.makedirs(os.path.join(ROOT, 'public/audio'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
wavfile.write(os.path.join(ROOT, 'public/audio/score.wav'), SR, pcm)
print(f'samples {pcm.shape[0]} = {pcm.shape[0] / SR:.3f} s  LUFS {final_lufs:.2f}  true-peak {final_tp:.2f} dBFS  sample-peak {20*np.log10(np.abs(out).max()):.2f}')

rms = np.sqrt((out.reshape(2, int(DUR), SR) ** 2).mean(axis=(0, 2)))
print('RMS dBFS per second:')
for s in range(0, int(DUR), 10):
    print(f'{s:3d}s: ' + ' '.join(f'{20*np.log10(v+1e-9):6.1f}' for v in rms[s:s + 10]))

# ---------------------------------------------------------------- plot
try:
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    fig, ax = plt.subplots(2, 1, figsize=(18, 8), sharex=True)
    tx = np.arange(N) / SR
    m = out.mean(axis=0)
    step = 48
    ax[0].plot(tx[::step], m[::step], lw=0.3)
    ax[0].set_ylabel('wave')
    f, tS, S = signal.spectrogram(m, SR, nperseg=4096, noverlap=3072)
    ax[1].pcolormesh(tS, f, 10 * np.log10(S + 1e-12), vmin=-120, vmax=-50, shading='auto')
    ax[1].set_yscale('symlog', linthresh=200)
    ax[1].set_ylim(20, 12000)
    ax[1].set_xlabel('s')
    for x, lab in [(38,'oleg'),(50,'problem'),(67,'ring'),(84,'chat'),(108,'scale'),(138,'finale')]:
        for a_ in ax:
            a_.axvline(x, color='r', lw=0.6)
        ax[0].text(x, 0.85, lab, color='r', fontsize=8)
    ax[0].set_xticks(range(0, int(DUR)+1, 5))
    plt.tight_layout()
    plt.savefig(os.path.join(ROOT, 'out/score.png'), dpi=80)
except Exception as e:
    print('plot failed', e)
