# Fractal Factory / Emergent Signals

Fractal Factory is Foxtrot's opt-in generative audio engine. Emergent Signals is
the original patch and musical-material library. No game audio, external samples,
speech, remote audio services or additional dependencies are used. The surrounding
Foxtrot mathematical renderer, CRT optics and navigation retain their approved
implementation. The physical enclosure belongs only to the audio panel.

## Ownership

`src/scripts/fractal-factory/` separates these responsibilities:

| File | Responsibility |
| --- | --- |
| `material.ts` | Portable patch records, scales, progressions, voicings, motifs, rhythms, arrangements, modulation and transition libraries; control defaults |
| `composition.js` | Seeded phrase decisions, short-term motif memory, bounded transformations and sample-clock event scheduling |
| `synthesis.js` | Fixed pool of 32 voices; subtractive/additive, selective FM, formant and noise-based instruments |
| `effects.js` | Eight overlapping ring-buffer grains, pitched grains, independent reverse fragments, filtered cross-delay and four damped reverberant combs |
| `dsp.js` | Parameter smoothing, synthesis/effects mix, DC removal, bus dynamics, perceptual volume and lookahead peak protection |
| `processor.js` | AudioWorklet adapter; stereo render quanta and four-Hz actual engine telemetry |
| `interpretation.ts` | Bounded CPU renderer-state interpretation |
| `browser.ts` | Trusted activation, worklet loading, context suspension, retry and disposal |
| `panel.ts` | Rotary interactions, switches, parameter persistence and page lifecycle |

`src/components/FractalFactory.astro` and `src/styles/fractal-factory.css` provide
semantic HTML and the industrial processor panel: a textured metal enclosure,
corner fasteners, recessed banks, engraved dial scales, knurled caps, inset amber
readouts and physical switch indicators. These treatments stay inside the panel;
the decorative hardware is hidden from assistive technology. There is no plugin framework,
native-audio project, WASM migration or standalone product logo.

Vite bundles the worklet and its imports through `?worker&url`; the emitted script
is loaded with `audioWorklet.addModule`, never instantiated as a Worker. It runs
in the audio rendering thread. Secure HTTPS or trustworthy localhost is required.
See the authoritative [AudioWorklet guidance](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet)
and [render-quantum contract](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletProcessor/process).
Block size is read from the output arrays rather than assumed by production DSP.

## Composition and instruments

The library contains 25 patches: four analog basses, four polysynths, three muted
keys, four synthetic voices, four industrial percussion instruments, three temporal
reflections and three granular source textures. Family identity has distinct
synthesis and envelope behavior; variation records adjust brightness, detuning,
modulation, saturation, gain, attack, release and effects sends. Bass and percussion
remain predominantly dry. Reverse and granular returns fragment the actual mix's
source history rather than replace it with an unrelated texture.

Minor, Dorian and suspended collections provide harmonic relationships. Phrase
voicings sustain over related root progressions; motifs recur through bounded
fragmentation, reversal, octave displacement, transposition and rhythmic variation.
Patch parameters morph toward another patch in the same family at a new onset.
Held voices also have independently timed internal filter movement. Harmonic
substitution uses curated common-tone transitions. Four arrangement states permit
long atmospheric passages and occasional industrial rhythms. Musical memory records
recent motif choices without prohibiting recognizable returns.

The audio sample clock schedules events inside the worklet. Main-thread stalls
cannot starve a JavaScript lookahead scheduler because there is no main-thread
note scheduler. All voice/grain slots and delay storage are allocated at setup.
Full voice pools decline a new onset rather than stealing an audible sustained
voice. State telemetry allocates at four Hz; audio samples and musical onsets do
not construct new buffers. Sustained sessions reuse bounded storage.

At 80 BPM / 40% Evolution, mutations occur approximately every 132 seconds;
arrangement changes occur on alternate generations. Mutation controls morph depth,
fragmentation and reversal likelihood. Evolution controls the generation interval;
Motion controls filter movement and rhythmic activity; Density controls optional
onsets. These operate independently of the mathematical scene cycle. Seeds
reproduce decisions when control and mathematical input histories also match.

Freeze suspends automatic patch/motif mutation while notes, envelopes, harmony and
effects continue. New seed is an explicit exception and queues new phrase material
at the next 16-step boundary; existing voices and tails survive. Bypass smoothly
removes effect returns while the composition and source history continue.

## Mathematical interpretation

No new framebuffer readbacks are introduced. Existing renderer datasets now also
expose current span, starting span, exponential zoom velocity and scene phase.
The existing two-second contrast heuristic is reused as a structural proxy.

| Input | Interpretation |
| --- | --- |
| Family | Related patch variation, scale and transition choice, applied at phrase boundaries |
| Logarithmic zoom depth | Held-voice brightness / timbral development |
| Exponential zoom velocity | Probability of restrained rhythmic activity |
| Existing sparse contrast | Bounded optional-onset density; a proxy, not measured mathematical complexity |
| Known family symmetry | Articulation stability; a family prior, not pixel-measured symmetry |
| Actual spatial rotation angle | Slow stereo-position bias for new voices |
| Crossfade blend | Common-tone substitution and a temporal reflection onset |

Continuous metrics smooth over three seconds. Spatial rotation is derived from the
same elapsed-time rate and phase as the shader. Pausing visuals holds their influence
while the independent composition continues. Without WebGL the engine uses bounded
neutral inputs and navigation remains available.

## Controls and persistence

Defaults are Volume 65, Mutation 75, Evolution 40, Motion 65, Density 65, Tempo 80
BPM, Glitter 38, Calm 82, Shine 24, Clouds 85, Space 85, Color 34, Echo 45, Reverse
42. Percentages describe normalized perceptual mappings, not literal wet gain.

Glitter adjusts grain frequency and amount; Calm lengthens fragments for smoother
movement; Shine increases octave-up grain probability. Clouds controls reverberant
decay/density; Space controls stereo width; Color controls processed tone; Echo
controls filtered cross-delay returns; Reverse controls independently overlapping
backwards fragments. Feedback remains bounded (reverb at most 0.8, delay at most
0.34). Granular returns do not feed themselves.

Native range semantics provide names, current values and keyboard focus. Vertical
mouse/touch dragging changes values; Shift enables fine adjustments, focused wheel
interaction adjusts intentionally, double-click restores that control, arrows
adjust, and Home/End reach bounds. Escape closes the nonmodal panel and returns
focus. Page navigation remains available outside it.

Normal adjustment rounds to whole percentages; Shift-drag, Shift-wheel and
Shift-arrow retain tenths and show the extra digit in the recessed numeric display.
Temporal controls share the lower row with the switch bank on desktop. Padding
is restrained without shrinking the 52px rotary controls or 44px switch targets;
smaller displays retain scrolling. Amber lamps, depressed caps and explicit ON/OFF
labels distinguish switch states without relying on color alone.

Only numeric parameters are stored under `phoxy.fractal-factory.v1`. Audio enable,
open-panel state, freeze and bypass do not persist. A fresh document always starts
silent. Audio activation requires the explicit Audio switch. Hidden pages suspend
their context; returning resumes only a previously enabled session. Navigation
closes the context and port, disconnects the node, aborts listeners and cancels the
mathematical polling interval. Failed initialization can be retried.

## Gain staging and qualification

Per-patch gains and sends precede a headroom-conscious bus, DC blocker, stereo-linked
dynamics and calibrated bus makeup. Volume follows a power curve. A five-ms
lookahead protector and final sample ceiling of 0.78 leave intersample headroom;
that ceiling alone is not a universal true-peak proof. Measure rendered sessions
with an oversampled true-peak meter, including dense and maximum-volume cases.
Parameters, mute and effect bypass ramp instead of stepping audible gains.

Run `node --test tests/fractalFactory.test.mjs tests/fractalFactory.browser-integration.test.mjs`
for deterministic DSP and browser lifecycle boundaries. Run
`node tests/fractalFactory.render.mjs` for a ten-minute default and three-minute
maximum/dense 48-kHz float WAV render with installed local FFmpeg EBU R128 / true-peak
measurement. The exact production DSP is used, not an alternate offline synthesizer.
Outputs live in ignored `docs/reports/fractal-factory/`.

After starting Astro in background mode, run `node tests/foxtrot.browser.mjs` with
`FOXTROT_OUTPUT=docs/reports/fractal-factory/browser` to combine the existing native
GPU regression with audio, independent controls, real pointer/touch/keyboard,
preference and responsive-panel checks. Use `npm run check`, `npm run build` and all
`tests/*.test.mjs` for repository regression. Reports distinguish measured results
from future manual qualification.

Offline block timings are host benchmarks, not a guarantee of audio deadlines.
Software WebGL and one Chromium engine cannot certify physical mobile GPUs,
Safari/Firefox, driver/device latency, continuous hardware playback, or audible
musical quality. Listening review, headphones/speakers, long real-time sessions,
extreme-control audition and assistive-technology review remain required before
claiming artistic or broad-device qualification.
