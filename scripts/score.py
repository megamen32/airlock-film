#!/usr/bin/env python3
"""Synthesized film score for the Airlock film (100 s, 48 kHz stereo 16-bit).
Run: python3 scripts/score.py   ->  public/audio/score.wav, out/score.png
Deterministic (seeded). Cue sheet: SCREENPLAY.md section "E · Звук"."""
import os, sys
import numpy as np
from scipy import signal, io
from scipy.io import wavfile

SR = 48000
DUR = 100.0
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


def cue_pain():
    # 0-14 s drone + accelerating clock
    chord(0.0, [33, 40, 45], att=2.5, hold=10.5, rel=1.0, amp=0.50, bright=0.7, send=0.35, spread=0.3,
          ranks_on=(1, 1, 0, 0))
    # slow growing tension: a high fifth that fades in
    chord(3.0, [57, 64], att=7.0, hold=3.5, rel=0.5, amp=0.12, bright=0.5, send=0.5, spread=0.6, ranks_on=(0, 1, 0, 0))
    t, k = 0.5, 0
    while t < 13.45:
        u = t / 13.5
        tick(t, amp=0.55 + 0.6 * u, tock=(k % 2 == 1), pan=-0.15 if k % 2 == 0 else 0.15)
        iv = 0.95 * (0.14 / 0.95) ** (u ** 0.9)
        t += iv
        k += 1


def cue_ring():
    # 14-22 chord A minor, peak 18.7 with sub boom
    notes = [21, 33, 40, 45, 48, 52, 57, 60, 64]
    chord(14.0, notes, att=4.4, hold=1.6, rel=4.5, amp=0.85, bright=0.85, send=0.6, spread=0.55, stagger=0.25)
    riser(15.0, 3.65, 0.35)
    boom(18.7, amp=1.0)


def cue_phrase():
    # 22-32 pad + keyboard + whoosh
    chord(21.6, [45, 52, 59, 60, 64], att=2.5, hold=8.5, rel=3.0, amp=0.28, bright=0.55, send=0.7, spread=0.5,
          ranks_on=(0, 1, 1, 0))
    phrase = 'Хочу каждое утро знать, что не так с продажами и что с этим делать'
    for i, ch in enumerate(phrase):
        f = 74 + 2 * i
        t = (660 + f) / FPS
        rr = np.random.default_rng(100 + i)
        key_click(t, amp=rr.uniform(0.6, 1.0), low=(ch == ' '), pan=rr.uniform(-0.25, 0.25))
    send_t = (660 + 236) / FPS
    key_click(send_t - 0.01, amp=1.3, low=True)
    whoosh(send_t, 1.3, 300, 7000, 0.7, peak=0.3)
    ping(send_t + 0.05, mtof(93), 0.5, decay=1.8)


def cue_decompose_assemble():
    # 32-64 pads, pulsing bass, pings, latches
    chord(31.8, [45, 52, 57, 59, 64], att=3.0, hold=14.5, rel=3.0, amp=0.30, bright=0.6, send=0.65, ranks_on=(0, 1, 1, 0))
    chord(47.8, [45, 52, 57, 60, 64], att=3.0, hold=14.0, rel=3.0, amp=0.34, bright=0.65, send=0.65, ranks_on=(1, 1, 1, 0))
    # pulsing bass 2 Hz, grows
    t0, t1 = 32.0, 64.0
    beat = 0.5
    k = 0
    t = t0
    while t < t1 - 0.2:
        u = (t - t0) / (t1 - t0)
        d = 0.6
        tb = tt(d)
        f = 55.0 if (k // 8) % 2 == 0 else 49.0 * 1.0 + 6.0 * 0  # A1 / G1
        s = (np.sin(2 * np.pi * f * tb) + 0.3 * np.sin(4 * np.pi * f * tb)) * np.exp(-tb / 0.22) * np.minimum(1, tb / 0.01)
        place(s, t, 0, 0.1, 0.12 + 0.55 * u ** 1.3)
        t += beat
        k += 1
    # pings: decompose 32-48 (~every 0.6 s), assemble 48-64 (~every 0.42 s) with latches
    t = 32.4
    while t < 48:
        f = mtof(A_MIN_PENT[rng.integers(0, len(A_MIN_PENT))])
        ping(t, f, rng.uniform(0.5, 0.9), pan=rng.uniform(-0.7, 0.7))
        t += rng.uniform(0.45, 0.8)
    t = 48.2
    while t < 63.7:
        f = mtof(A_MIN_PENT[rng.integers(0, len(A_MIN_PENT))])
        p = rng.uniform(-0.7, 0.7)
        ping(t, f, rng.uniform(0.55, 0.95), pan=p)
        latch(t + 0.12, rng.uniform(0.6, 1.0), pan=p * 0.6)
        t += rng.uniform(0.32, 0.55)


def cue_done():
    # 64 C major chord, brighter, with sparkle; pad afterwards
    chord(63.7, [36, 48, 55, 60, 64, 67, 72], att=1.2, hold=4.8, rel=5.5, amp=0.80, bright=1.15, send=0.6, spread=0.6, stagger=0.1)
    for k, m in enumerate([84, 88, 91, 96, 100]):
        ping(64.0 + 0.09 * k, mtof(m), 0.7, pan=-0.5 + 0.25 * k, decay=2.0)
    boom(64.0, amp=0.35, f0=70, f1=38, sweep=0.2, decay=0.7, length=2)
    chord(69.5, [48, 55, 64, 67, 71], att=3.0, hold=5.0, rel=4.0, amp=0.28, bright=0.6, send=0.7, ranks_on=(0, 1, 1, 0))
    t = 66.0
    while t < 77:
        ping(t, mtof(rng.choice([84, 88, 91, 93, 96])), 0.4, pan=rng.uniform(-0.6, 0.6), decay=2.0)
        t += rng.uniform(1.4, 2.2)


def cue_finale():
    # 78-90 riser + swelling organ, 90 final chord
    riser(78.0, 11.75, 0.6)
    chord(77.5, [29, 41, 48, 53, 57, 60, 64], att=10.5, hold=1.5, rel=0.3, amp=0.55, bright=0.8, send=0.6, stagger=0.2)
    # heartbeat-like rising pulses
    for k in range(24):
        t = 80 + k * 0.4
        if t > 89.6:
            break
        u = (t - 80) / 10
        boom(t, amp=0.08 + 0.18 * u, f0=70, f1=45, sweep=0.12, decay=0.25, length=0.8)
    notes = [24, 36, 43, 48, 52, 55, 60, 64, 67, 72, 76]
    chord(89.8, notes, att=0.7, hold=3.5, rel=7.5, amp=1.0, bright=1.0, send=0.65, spread=0.7, stagger=0.05)
    boom(90.0, amp=0.9, f0=64, f1=32, sweep=0.4, decay=1.4, length=3.5)
    for k, m in enumerate([84, 88, 91, 96]):
        ping(90.1 + 0.15 * k, mtof(m), 0.55, pan=-0.4 + 0.27 * k, decay=2.5)


def cue_network():
    # D'': three ticks as the columns appear, source ignition, accelerating cascade of soft pings, organ accent at f2560
    for i in range(3):
        tick((2340 + 6 + 10 * i + 4) / FPS, amp=0.9, tock=(i == 1), pan=-0.5 + 0.5 * i)
    t0 = (2340 + 206) / FPS
    boom(t0, amp=0.28, f0=80, f1=44, sweep=0.15, decay=0.6, length=1.6)
    ping(t0, mtof(84), 0.7, decay=2.0)
    n = 40
    for k in range(n):
        u = k / (n - 1)
        t = t0 + 0.12 + 4.0 * (u ** 1.7)
        ping(t, mtof(A_MIN_PENT[(k * 3 + (k // 7)) % len(A_MIN_PENT)]), 0.28 + 0.4 * u, pan=np.sin(k * 2.399) * 0.7, decay=1.2)
    chord(2560 / FPS - 0.05, [45, 52, 57, 64], att=0.18, hold=0.5, rel=1.2, amp=0.42, bright=0.9, send=0.6, spread=0.5)


cue_pain()
cue_ring()
cue_phrase()
cue_decompose_assemble()
cue_done()
cue_finale()
cue_network()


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

# hard silence 13.5 -> 13.9 (scene cut), 25 ms ramps
g = np.ones(N, np.float32)
a, b = int(13.5 * SR), int(13.9 * SR)
rmp = int(0.025 * SR)
g[a:b] = 0
g[a - rmp:a] = np.linspace(1, 0, rmp)
g[b:b + rmp] = np.linspace(0, 1, rmp)
mix *= g

# master: highpass, final fade 95->100
mix = signal.sosfilt(signal.butter(2, 22, 'high', fs=SR, output='sos'), mix, axis=1)
fa = int(93 * SR)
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

rms = np.sqrt((out.reshape(2, 100, SR) ** 2).mean(axis=(0, 2)))
print('RMS dBFS per second:')
for s in range(0, 100, 10):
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
    for x, lab in [(14, 'ring'), (18.7, 'boom'), (22, 'phrase'), (29.87, 'send'), (32, 'decomp'), (48, 'assem'), (64, 'done'), (78, 'riser'), (90, 'finale')]:
        for a_ in ax:
            a_.axvline(x, color='r', lw=0.6)
        ax[0].text(x, 0.85, lab, color='r', fontsize=8)
    ax[0].set_xticks(range(0, 101, 5))
    plt.tight_layout()
    plt.savefig(os.path.join(ROOT, 'out/score.png'), dpi=80)
except Exception as e:
    print('plot failed', e)
