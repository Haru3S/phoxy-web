# Fractal Factory

Fractal Factory is Foxtrot's opt-in generative audio engine. It creates an evolving electronic composition from original synthesized instruments, curated musical material and information from the mathematical display. **Emergent Signals** is its initial instrument and composition library; **Foxtrot** is the complete audiovisual community entrance.

The musical direction combines atmospheric, ambient and restrained industrial elements. It uses no game recordings, extracted samples, intelligible speech or remote audio library. Community hosting and membership remain on Stoat; the music runs locally in the visitor's browser.

This page describes source behavior at implementation revision [`9137b76`](https://github.com/Haru3S/phoxy-web/commit/9137b76cbec5bf9835db5d9d8f46711a159d9b2a). Check the deployed revision before treating it as a description of live-site availability; qualification results below are dated observations.

## Listening and controls

Open the waveform button beside Foxtrot's simulation pause control, then enable **Audio**. Opening the panel alone does not start playback. The panel starts closed, and every fresh visit starts with audio off.

Audio and the mathematical simulation are independent. You can pause the visuals while listening, mute the composition while the visuals continue, or close the panel without stopping either. Reduced-motion preferences govern the visual renderer; they do not automatically enable or mute music.

The panel preserves the industrial olive-charcoal enclosure, physical knobs, engraved scales, recessed displays and amber indicators. Temporal knobs share the lower desktop row with the switches. Smaller screens retain scrolling when required. Illuminated lamps, depressed switch caps, ON/OFF labels and accessible pressed states distinguish active controls.

### Knob interaction

- Drag vertically with a mouse or touch to change a value.
- Hold Shift while dragging for fine adjustment.
- Scroll while a knob has focus to adjust it; Shift provides finer steps.
- Use arrow keys to adjust, or Home/End to reach the parameter bounds.
- Double-click to restore that knob's default.
- Press Escape to close the panel and return focus to its button.

Normal adjustment uses whole percentages; fine adjustment exposes tenths in the recessed numeric display. Native range controls provide accessible names, values and keyboard focus. Tempo uses BPM rather than a percentage and ranges from 40 to 140 BPM.

### Composition controls

| Control | Default | What it changes |
| --- | ---: | --- |
| Volume | 65% | Perceptually scaled master output; does not change individual note choices |
| Mutation | 75% | Depth of patch morphing and likelihood of motif reversal or fragmentation at evolution boundaries |
| Evolution | 40% | Interval between automatic musical generations; higher values shorten that interval |
| Motion | 65% | Internal filter and stereo movement, plus the probability of rhythmic activity |
| Density | 65% | Optional melodic/textural onsets within the current arrangement |
| Tempo | 80 BPM | Musical step timing; a tempo change does not restart the composition |

### Granular, spatial and temporal controls

| Control | Default | What it changes |
| --- | ---: | --- |
| Glitter | 38% | Frequency and amount of small fragments taken from recent source audio |
| Calm | 82% | Forward-grain duration; longer fragments produce smoother movement |
| Shine | 24% | Probability of octave-up grains |
| Clouds | 85% | Reverberant return level and decay feedback |
| Space | 85% | Stereo width of processed returns |
| Color | 34% | Low-pass tone of the processed signal, from darker to brighter |
| Echo | 45% | Filtered stereo delay returns and bounded cross-feedback |
| Reverse | 42% | Frequency and prominence of independently overlapping backwards fragments |

Percentages are normalized controls, not literal wet/dry mix percentages. A high Clouds value, for example, does not send every instrument entirely into reverb.

### Switches and actions

| Action | Behavior |
| --- | --- |
| Audio | Smoothly enables or mutes the output; mute does not reset the composition |
| Freeze evolution | Suspends automatic patch and motif mutation; existing notes, harmony, internal modulation and effects continue |
| Effects bypass | Smoothly removes processed returns while preserving the dry composition and updating effect history |
| New seed | Queues new musical material for the next 16-step phrase boundary; existing voices and effect tails survive |
| Restore defaults | Restores all knob defaults and turns freeze/bypass off; does not force playback on or restart the engine |

New seed is an explicit action and still works while automatic evolution is frozen. The display briefly shows the adjusted parameter or queued seed; otherwise it reports the actual arrangement, generation, output RMS and peak-protector activity. Its RMS reading is not an integrated LUFS loudness measurement.

## How a composition develops

Fractal Factory combines curated material with bounded, seeded variation. It does not choose unrestricted random pitches on every frame. Its libraries contain related scales, root progressions, chord voicings, melodic motifs, rhythmic patterns, arrangement states, modulation patterns and transition choices.

The composer schedules an eighth-note step from the audio sample clock. At 80 BPM, one step lasts 0.375 seconds and a 16-step phrase lasts six seconds. Sustained chord voicings, bass, optional keys, synthetic voices and occasional percussion have different onset rules and durations. Their overlap provides continuity between phrases.

Automatic evolution can select a different motif or rhythm, shorten a motif into fragments, reverse its note order, move notes by an octave, transpose material, change the pitch collection, or morph a patch toward another variation in the same family. A short recent-motif record discourages immediate repetition while allowing recognizable material to return.

At the default 80 BPM and 40% Evolution, an automatic generation occurs approximately every 132 seconds. Arrangement changes occur on alternate generations. The four arrangement states are **Substrate**, **Interference**, **Machine room** and **Afterimage**; their different density, percussion and voice settings permit quiet passages as well as rhythmic sections. Changing tempo, Evolution or the seed changes the timing or sequence of later decisions.

Several timescales coexist: oscillators operate at audio rate, held voices have slow filter/stereo movement, musical phrases last seconds, patch/motif generations take minutes, and arrangements develop over longer sessions. A sustained voice can evolve internally without needing a new note.

Each engine session starts with a generated seed. A known seed can reproduce decisions through the engine API or offline renderer when the control settings and mathematical input history also match. The panel provides New seed, not a saved-session loader or a custom-seed text field.

## Emergent Signals instruments

The initial library has 25 named variations across seven families.

| Family | Patches | Role and synthesis |
| --- | --- | --- |
| Analog bass | Submerged, Resonant, Pulsating, Overdriven | Filtered harmonic oscillators, detuning and controlled saturation; bass foundation with restrained effects sends |
| Polyphonic synthesizers | Spectral, Hollow, Warm, Detuned | Layered harmonic/detuned oscillators, slow envelopes and evolving filtering for sustained harmony |
| Muted keys | Electric, Filtered, Degraded | Soft attacks, decaying envelopes, selective frequency modulation and filtered/saturated tone |
| Synthetic voices | Phantom, Formant, Whisper, Fragmented | Harmonic carriers shaped around moving formant regions, with noise for breath-like texture; no speech |
| Industrial percussion | Hydraulic, Pneumatic, Relay, Metallic | Pitch-swept oscillators, filtered noise and metallic modulation with short envelopes |
| Temporal reflections | Residual, Displaced, Ghost Field | Transition-triggered synthesized material with generous effects sends; backwards playback is supplied separately by the effects engine |
| Granular textures | Diffuse, Spectral Dust, Fragmented | Synthesized tonal/noise source textures that also feed the shared fragment-processing path |

Patch records specify brightness, detuning, modulation, drive, gain, attack, release and send amount. Morphing interpolates selected parameters toward a neighboring patch in the same family. These are original synthesis variations, not hardware emulations or external sample presets.

## How the mathematics influences the music

Foxtrot already knows its current family, camera trajectory, rotation and crossfade state. Fractal Factory reads those CPU-side values and reuses the renderer's existing sparse contrast estimate. It adds no framebuffer readback for sonification.

| Renderer information | Musical influence |
| --- | --- |
| Mandelbrot, Multibrot, Julia, Clifford or Hopf family | Related patch variations, scale/voicing and transition choices |
| Logarithmic zoom depth | Brightness and internal timbral development of held voices |
| Exponential zoom speed | Probability of rhythmic activity within an arrangement |
| Existing sparse contrast estimate | Bounded optional-onset density |
| Family symmetry prior | Articulation stability and variation |
| Spatial rotation derived from elapsed time and scene phase | Slow stereo-position bias for new voices |
| Crossfade blend | Harmonic substitution and a transition-reflection onset |

Contrast is a structural proxy, not a precise measure of mathematical complexity. Symmetry is a family-based prior, not a fresh pixel analysis. Continuous values are bounded and smoothed over three seconds; the page sends current metrics twice a second. Discrete family selection can affect patches at phrase boundaries, while other decisions follow their own scheduling rules.

The result is related music and imagery without rigid note-to-frame synchronization. Visual pause holds the renderer's influence while the independent composition continues. If the renderer is unavailable, the audio engine can still operate with neutral initial inputs.

## Signal and effects path

```mermaid
flowchart TD
    Materials["Curated material and session seed"] --> Composer["Sample-clock composition"]
    Visuals["Bounded mathematical state"] --> Composer
    Visuals --> Synth["32-voice synthesis pool"]
    Composer --> Synth
    Synth --> Dry["Dry instrument mix"]
    Synth --> Sends["Per-instrument effects sends"]
    Sends --> History["Four-second stereo history"]
    History --> Grains["Forward, pitched and reverse fragments"]
    History --> Delay["Filtered cross-delay"]
    Sends --> Reverb["Damped reverberant combs"]
    Grains --> Returns["Processed tone and stereo width"]
    Delay --> Returns
    Reverb --> Returns
    Dry --> Bus["DC removal and linked bus dynamics"]
    Returns --> Bus
    Bus --> Master["Smoothed volume and calibrated makeup"]
    Master --> Protection["Lookahead protection and output ceiling"]
    Protection --> Output["Stereo browser output"]
```

In prose, the synthesizer sends its direct mix to the output bus and selected amounts to the effects. Bass and percussion use lower sends than atmospheric instruments. Effects returns then rejoin the dry composition before bus dynamics and output protection.

Granular processing reads short fragments from recent source history, interpolates samples, and applies a Hann window so fragment boundaries fade rather than switch abruptly. Up to eight fragments can overlap. Shine can play a forward fragment at twice its source rate, raising it an octave. Reverse starts separate backwards fragments over the still-playing forward music; it never reverses the entire composition.

Musical phrase reversal is a different operation: it changes the order of motif notes before synthesis. Audio reversal reads already-generated sound backwards. Both can occur independently.

The delay has unequal left/right timings and filtered cross-feedback. Four damped combs form the reverberant return. Reverb feedback is bounded at 0.8 and delay cross-feedback at 0.34; grain returns do not feed themselves. Color shapes processed tone and Space adjusts the returns' stereo width. Effects bypass fades the combined return without stopping the underlying source history.

## Browser architecture and lifecycle

Composition, synthesis, effects and mixing run in an AudioWorklet on the audio rendering thread. The page handles controls, preferences, renderer interpretation and context lifetime. There is no main-thread note-scheduling timer that must keep filling an audio queue while the GPU or interface is busy.

Vite bundles the worklet dependencies using `?worker&url`; the resulting URL is loaded into the AudioWorklet, not instantiated as an ordinary Worker. Production DSP uses the actual output-array length and device sample rate. Oscillator lookup data, voice/grain slots and delay storage are prepared before processing. A full 32-voice pool declines a new onset rather than abruptly stealing a sustained voice. Engine telemetry is sent four times a second.

Only numeric parameter preferences persist locally, under `phoxy.fractal-factory.v1`. Audio enable, freeze, bypass, panel visibility and the session seed are not restored as playback state. Storage failures fall back to in-memory settings. No account, server-side preference store or audio upload is involved.

Hidden pages suspend the audio context. Returning resumes only a session the visitor had enabled. Page departure closes the context and message port, disconnects the node and removes listeners/polling. Restored page DOM resets the hardware switches and display to a silent state. Failed initialization or a failed processor releases its resources and offers an explicit retry; navigation and visual controls remain independent.

## Source ownership

| Repository path | Responsibility |
| --- | --- |
| [src/scripts/fractal-factory/material.ts](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/material.ts) | Instrument records, musical libraries, control definitions and defaults |
| [src/scripts/fractal-factory/composition.js](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/composition.js) | Seeded decisions, phrase scheduling, memory and evolution |
| [src/scripts/fractal-factory/synthesis.js](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/synthesis.js) | Oscillators, envelopes, filtering, formants, saturation and voice pool |
| [src/scripts/fractal-factory/effects.js](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/effects.js) | Source history, grains, reverse fragments, delay and reverb |
| [src/scripts/fractal-factory/dsp.js](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/dsp.js) | Smoothing, synthesis/effects mix, dynamics, output protection and telemetry |
| [src/scripts/fractal-factory/processor.js](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/processor.js) | AudioWorklet adapter |
| [src/scripts/fractal-factory/interpretation.ts](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/interpretation.ts) | Mathematical-state mapping |
| [src/scripts/fractal-factory/browser.ts](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/browser.ts) | Explicit activation, context lifecycle, loading and failure/retry |
| [src/scripts/fractal-factory/panel.ts](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/fractal-factory/panel.ts) | Knob/switch interaction, display, storage and page lifecycle |
| [src/components/FractalFactory.astro](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/components/FractalFactory.astro) | Semantic panel markup |
| [src/styles/fractal-factory.css](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/styles/fractal-factory.css) | Industrial panel styling and responsive layout |
| [src/scripts/foxtrot/renderer.ts](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/src/scripts/foxtrot/renderer.ts) | Visual renderer and CPU metadata exposed to the audio interpreter |

[The repository implementation reference](https://github.com/Haru3S/phoxy-web/blob/9137b76cbec5bf9835db5d9d8f46711a159d9b2a/docs/fractal-factory.md) provides additional maintenance detail. The surrounding mathematical and CRT rendering belongs to [Textmode and character animations](Textmode-Animations). The Wiki's older audit baseline predates this engine; the source links above use its implementation revision.

## Output calibration and qualification

Individual patch gains and effects sends precede DC removal, stereo-linked dynamics, a perceptual master-volume curve and calibrated makeup gain. A five-millisecond lookahead protector and final sample ceiling of 0.78 provide headroom. That sample ceiling alone is not proof of a universal true-peak limit.

On December 10, 2026, offline renders of the production DSP at 48kHz stereo with seed `945781` and recorded mathematical-family changes produced these FFmpeg EBU R128 / true-peak results:

| Configuration | Duration | Integrated loudness | True peak |
| --- | ---: | ---: | ---: |
| Default controls, Volume 65 | 10 minutes | −16.7 LUFS | −4.0 dBTP |
| Default controls, Volume 100 | 3 minutes | −11.5 LUFS | −2.1 dBTP |
| All controls maximum, 140 BPM | 3 minutes | −10.3 LUFS | −2.1 dBTP |

These are historical measurements of those sessions, not fixed output specifications for every seed, device or control combination. No exact silent blocks after warmup or declined voice onsets occurred in those renders. Default loudness met the initial approximately −18 to −16 LUFS target; maximum-volume settings were intentionally louder.

The same implementation cycle passed 100 repository regression tests, subsequently enabled the optional local HTTP checks, and passed 48 full native Chromium checks plus 32 focused panel/audio checks. Coverage included each patch, deterministic output, effects, bounds, freeze/reseed, failure cleanup, desktop/mobile controls, preference restoration, actual visual crossfade during dense audio and context disposal. History/visibility checks include synthetic events; those are not full physical-device or BFCache qualification.

At 48kHz, a 128-frame block has a 2.667ms budget. Offline p99 computation was 0.387–0.545ms in those sessions, but maximum observations reached 5.76–8.84ms. Native graphics tests used software WebGL. Neither result guarantees glitch-free hardware audio or physical-GPU performance. No subjective listening review was performed; musical quality, clicks/pumping, long real-time playback, hardware/device/browser coverage and broader accessibility review remain open.

### Reproducing checks

From the repository root:

```sh
node --test tests/fractalFactory.test.mjs tests/fractalFactory.browser-integration.test.mjs
node tests/fractalFactory.render.mjs
```

The render command uses installed local FFmpeg and writes a ten-minute default render, two three-minute stress renders and measurements to ignored `docs/reports/fractal-factory/`. It does not publish audio or modify application settings.

For native browser qualification, start Astro with `astro dev --background` as required by [Development workflow](Development-Workflow), then run `node tests/foxtrot.browser.mjs`. The runner accepts a loopback `SITE_TEST_URL`; its default is `http://127.0.0.1:4322/`. `FOXTROT_OUTPUT` selects an ignored evidence directory. Set `FACTORY_ONLY=1` to run the focused panel/audio checks without the full visual scene suite. The native runner uses an isolated Chromium profile and cleans up its owned browser resources.

See [Testing and validation](Testing-and-Validation) for repository-wide checks and [Wiki maintenance](Wiki-Maintenance) for updating and publishing this documentation. Completion reports, recordings and screenshots remain local ignored artifacts; this page carries the reusable explanation independently of them.
