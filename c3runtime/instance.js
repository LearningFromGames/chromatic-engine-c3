"use strict";
{
    const C3 = globalThis.C3;
    const DEFAULT_FLAM_WINDOW_MS = 50;
    const DEFAULT_QUIET_TIME_MS = 2000;
    const DEFAULT_NOISE_SAMPLE_MS = 1000;
    const DEFAULT_TYPE_CUTOFF_HZ = 1000;
    C3.Plugins.Chromatic_ChromaticEngine.Instance = class ChromaticEngineInstance extends globalThis.ISDKInstanceBase {
        constructor() {
            super();
            // Slope-based onset detection
            this._lastInputSlope = 0;
            this._lastInputIsFlam = 0;
            this._lastTriggerType = "";
            this._recentLevels = [];

            // Warning system for SetAudioLevel
            this._lastExternalLevelUpdate = performance.now();
            this._hasWarnedAboutAudioLevel = false;

            // ── v1.5 FLAGS & TUNABLES ─────────────────────────────────
            this._flamWindowMs = DEFAULT_FLAM_WINDOW_MS;
            this._quietTimeMs = DEFAULT_QUIET_TIME_MS;
            this._noiseSampleMs = DEFAULT_NOISE_SAMPLE_MS;
            this._typeCutoffHz = DEFAULT_TYPE_CUTOFF_HZ;

            this._fastTriggerMode = false;
            this._debounceMode = "strict";
            this._latencyOffset = 30;
            this._adaptiveThreshEnabled = false;
            this._flamDetectEnabled = false;

            this._pendingFlam = false;  // NEW (for flam pre‑flag)
            this._noiseRecalcTimer = 0;      // NEW (for adaptive threshold)
            // ───────────────────────────────────────────────────────────

            this._previousLevel = -100;  // Last frame's audio level
            this._slopeThreshold = 15;   // dB/second rise to trigger
            this._slopeHistorySize = 3;  // Average over 3 frames
            this._slopeHistory = new Array(this._slopeHistorySize).fill(0);     // Recent slopes for smoothing
            this._useSlopeDetection = false;  // Feature flag
            this._currentSlope = 0;       // Current calculated slope
            // Voice/clap detection
            this._lastInputType = "unknown";
            this._frequencyBias = 0;
            this._lowBin = 20;
            this._highBin = 160;
            this._detectionMode = "standard";
            /* TIMING */
            this._debounceMs = 120;        // default when no chart



            this._thresholdPercentage = 0.5;  // Default 50% into dynamic range
            this._runtime = this.runtime;
            this._version = "1.0.0-beta";
            this._chart = null;
            this._audioThreshold = -20;
            this._audioLevel = -60;
            this._wasAboveThreshold = false;
            this._initializationTimer = 100; // Minimal 100ms startup delay
            this._isReadyForAudioCheck = false;
            this._initializationCompleteTime = 0;
            this._isPaused = false;
            this._lastTriggerTime = 0;
            this._lastInputTime = -1;
            this._lastInputVolume = 0;
            this._inputTimeHistory = [];
            this._sustainedInputTimer = 0;
            this._sustainedThresholdMs = 150;
            this._sustainedGraceDuration = 75;
            this._sustainedGraceTimer = 0;
            this._volumeHistory = [];
            // Volume band thresholds
            this._quietThreshold = -50;
            this._mediumThreshold = -35;
            this._loudThreshold = -20;

            // For adaptive threshold

            this._trendState = 0;
            // READ PROPERTIES FROM EDITOR
            const properties = this._getInitProperties();
            if (properties && properties.length >= 4) {
                // First 4 properties are the same for old and new formats
                this._flamWindowMs = properties[0] || DEFAULT_FLAM_WINDOW_MS;
                this._quietTimeMs = properties[1] || DEFAULT_QUIET_TIME_MS;
                this._noiseSampleMs = properties[2] || DEFAULT_NOISE_SAMPLE_MS;
                this._typeCutoffHz = properties[3] || DEFAULT_TYPE_CUTOFF_HZ;

                if (properties.length >= 7) {
                    // New format has 3 additional properties at the end
                    const CAPTURE_MODES = ["manual", "worklet", "auto"];
                    this._captureMode = CAPTURE_MODES[properties[4]] || "auto";
                    this._fftSize = properties[5] || 256;
                    this._postInterval = properties[6] || 128;
                } else {
                    // Old format - use defaults for new properties
                    this._captureMode = "manual";
                    this._fftSize = 256;
                    this._postInterval = 128;
                }
            } else {
                // No properties - use all defaults
                this._captureMode = "manual";
                this._fftSize = 256;
                this._postInterval = 128;
                this._flamWindowMs = DEFAULT_FLAM_WINDOW_MS;
                this._quietTimeMs = DEFAULT_QUIET_TIME_MS;
                this._noiseSampleMs = DEFAULT_NOISE_SAMPLE_MS;
                this._typeCutoffHz = DEFAULT_TYPE_CUTOFF_HZ;
            }

            // Initialize worklet properties
            this._audioContext = null;
            this._workletNode = null;
            this._mediaStream = null;
            // Try to initialize worklet if not manual mode
            this._workletInitialized = false;
            this._workletInitPending = (this._captureMode !== "manual");
            // Auto-calibration properties
            this._isCalibrating = false;
            this._calibrationStartTime = 0;
            this._calibrationDuration = 3000; // 3 seconds default
            this._calibrationSamples = [];

            this._noiseFloor = -60;
            this._peakLevel = -60;
            this._suggestedThreshold = -40;

            // Visual feedback helper properties
            this._volumeMin = -60;
            this._volumeMax = -20;

            // Input smoothing properties
            this._smoothingLevel = 0.5; // 0 = no smoothing, 1 = max smoothing
            this._smoothedLevel = -60;
            this._smoothingHistory = [];
            this._smoothingHistorySize = 5;
            this._quietSamples = [];
            this._loudSamples = [];
            // ----- Auto-calibration state -----


            this._suggestedMinDb = -60;
            this._suggestedMaxDb = -20;


            // ── Easy-Calibrate flags ───────────────────────────────
            this._easyCalibrate = false;   // true while Easy Cal is running
            this._calibrationPhase = 0;      // 0 = quiet, 1 = loud
            this._easyQuietMs = 1000;    // default 1 s
            this._easyLoudMs = 2000;    // default 2 s
            /* ––– Dynamic-shift (crescendo) defaults ––– */
            this._trendWindowMs = 500;   // window length in milliseconds
            this._trendDiffDb = 2;     // required dB change
            this._trendWindowSamples = 30; // derived; updated each SetDynamicShiftDetector
            // Input history for visualization
            this._inputHistorySize = 20;
            this._inputHistory = []; // Array of {time, volume, sustained}
            /* ––– Sustained-hold helpers ––– */
            this._sustainedThresholdMs = 150;   // already exists – leave
            this._sustainedActive = false; // true between start & end
            this._recomputeTrendSamples();
            this._setTicking(true);

        }

        _release() {
            super._release();

            // Clean up audio resources
            if (this._audioContext) {
                this._audioContext.close();
            }
            if (this._mediaStream) {
                this._mediaStream.getTracks().forEach(track => track.stop());
            }
            if (this._workletNode) {
                this._workletNode.disconnect();
            }
        }

        async _initializeWorklet() {
            try {
                const canWorklet = typeof AudioWorkletNode !== 'undefined';

                if (!canWorklet) {
                    console.log("[ChromaticEngine] AudioWorklet not available, using manual mode");
                    this._captureMode = "manual";
                    return false;
                }

                this._mediaStream = await navigator.mediaDevices.getUserMedia({
                    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
                });

                this._audioContext = new AudioContext({ latencyHint: 'interactive' });

                // Inline the worklet code
                const workletCode = `
class RMSProcessor extends AudioWorkletProcessor {
    constructor(options) {
        super();
        const opts = options.processorOptions || {};
        this.fftSize = opts.fftSize || 256;
        this.hopSize = opts.hopSize || 128;
        this.buffer = new Float32Array(this.fftSize);
        this.writeIndex = 0;
    }

process(inputs, outputs) {
        const input = inputs[0];
        // Handle empty inputs (common in first 70 calls)
        if (!input || !input[0] || input[0].length === 0) {
            return true; // Keep processor alive
        }
        
        const channelData = input[0];
        
        for (let i = 0; i < channelData.length; i++) {
            this.buffer[this.writeIndex++] = channelData[i];
            
            if (this.writeIndex >= this.fftSize) {
                let sumSquares = 0;
                for (let j = 0; j < this.fftSize; j++) {
                    sumSquares += this.buffer[j] * this.buffer[j];
                }
                const rms = Math.sqrt(sumSquares / this.fftSize);
                
                this.port.postMessage({ rms: rms });
                
                this.writeIndex -= this.hopSize;
                if (this.writeIndex > 0) {
                    for (let j = 0; j < this.writeIndex; j++) {
                        this.buffer[j] = this.buffer[j + this.hopSize];
                    }
                }
            }
        }
        
        return true;
    }
}

registerProcessor('rms-processor', RMSProcessor);`;

                const blob = new Blob([workletCode], { type: 'application/javascript' });
                const workletUrl = URL.createObjectURL(blob);

                await this._audioContext.audioWorklet.addModule(workletUrl);

                // Clean up the blob URL
                URL.revokeObjectURL(workletUrl);

                const source = this._audioContext.createMediaStreamSource(this._mediaStream);
                this._workletNode = new AudioWorkletNode(this._audioContext, 'rms-processor', {
                    processorOptions: { fftSize: this._fftSize, hopSize: this._postInterval }
                });

                source.connect(this._workletNode);
                // CRITICAL: Must connect to destination for processing to work!
                this._workletNode.connect(this._audioContext.destination);

                this._workletNode.port.onmessage = (event) => {
                    const { rms } = event.data;
                    const db = rms > 0 ? 20 * Math.log10(rms) : -100;
                    this._audioLevel = Math.max(-100, Math.min(0, db));
                    this._lastExternalLevelUpdate = performance.now();

                    if (this._isReadyForAudioCheck) {
                        this._recentLevels.push(this._audioLevel);
                        if (this._recentLevels.length > 100) this._recentLevels.shift();
                    }

                    if (this._isCalibrating && this._isReadyForAudioCheck) {
                        this._calibrationSamples.push(this._audioLevel);

                        if (this._easyCalibrate) {
                            (this._calibrationPhase === 0 ? this._quietSamples : this._loudSamples)
                                .push(this._audioLevel);
                        }
                    }
                };

                this._captureMode = "worklet";
                console.log("[ChromaticEngine] Running in worklet mode - no Every Tick needed!");
                return true;

            } catch (error) {
                console.warn("[ChromaticEngine] Worklet failed, using manual mode:", error);
                this._captureMode = "manual";
                return false;
            }
        }
        _tick() {
            if (this._isPaused)
                return;


            // Initialize worklet on first tick if needed
            if (this._workletInitPending && !this._workletInitialized) {
                this._workletInitPending = false;
                this._initializeWorklet().then(success => {
                    this._workletInitialized = success;
                    if (!success) {
                        console.log("[ChromaticEngine] Worklet failed, using manual mode");
                    }
                });
            }
            /* dt bookkeeping */
            const dt = this._runtime.dt;
            const dtMs = dt * 1000;

            // Check if SetAudioLevel is being called
            if (this._isReadyForAudioCheck) {
                const timeSinceUpdate = performance.now() - this._lastExternalLevelUpdate;
                if (timeSinceUpdate > 500 && !this._hasWarnedAboutAudioLevel) {
                    console.warn(`[ChromaticEngine] SetAudioLevel hasn't been called for ${Math.round(timeSinceUpdate)}ms. Did you forget Every Tick → Set Audio Level?`);
                    this._hasWarnedAboutAudioLevel = true;
                }
            }

            /* 500 ms start-up delay to ignore init noise */
            if (!this._isReadyForAudioCheck) {
                this._initializationTimer = Math.max(0, this._initializationTimer - dtMs);
                if (this._initializationTimer <= 0) {
                    this._isReadyForAudioCheck = true;
                    this._initializationCompleteTime = performance.now();
                    this._wasAboveThreshold = false; // Ensure clean state
                    console.log("🎵 Chromatic Engine v1.0.0 initialized - Let's make some music!");
                    console.log("[ChromaticEngine] Audio monitoring is now active. Waiting 0.5s before allowing triggers.");
                }
                return;
            }

            /* Hysteresis (+1 dB) + debounce */
            const isAboveThreshold = this._audioLevel > (this._audioThreshold + 1);
            const now = performance.now();

            // ── FastTrigger & Soft Debounce (v1.5) ────────────────────
            const slopeTrigger = this._useSlopeDetection && this._currentSlope > this._slopeThreshold;
            const fastBypass = this._fastTriggerMode && slopeTrigger;
            const timeSinceLast = now - this._lastTriggerTime;
            let debounceLocked = timeSinceLast < this._debounceMs;
            if (this._debounceMode === "soft" &&
                this._lastInputType !== this._lastTriggerType)
                debounceLocked = false;
            // Add a minimum time before first trigger to prevent startup false positives
            // In the _tick() method, around line 135-180
            const hasBeenActiveEnough = (now - this._initializationCompleteTime) > 500; // Minimal 500ms after init
            const hitNow = (isAboveThreshold || slopeTrigger) && !this._wasAboveThreshold;

            if (hitNow && (!debounceLocked || fastBypass) && hasBeenActiveEnough) {
                // Process the actual trigger
                this._lastInputSlope = this._currentSlope;
                this._lastInputIsFlam = this._pendingFlam ? 1 : 0;
                this._pendingFlam = false;

                /* bookkeeping for expressions */
                this._lastInputTime = now - this._latencyOffset;
                this._lastInputVolume = this._audioLevel;

                this._inputTimeHistory.push(now);
                while (this._inputTimeHistory.length &&
                    now - this._inputTimeHistory[0] > 2000) {
                    this._inputTimeHistory.shift();
                }

                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnAudioThresholdCrossed);

                this._lastTriggerType = this._lastInputType;
                this._lastTriggerTime = now;

                // Keep the input history push
                this._inputHistory.push({
                    time: now,
                    volume: this._audioLevel,
                    sustained: this._sustainedActive,
                    timeSinceLast: this._inputHistory.length > 0 ?
                        now - this._inputHistory[this._inputHistory.length - 1].time :
                        -1,
                    inputType: this._lastInputType,
                    frequencyBias: this._frequencyBias
                });
                if (this._inputHistory.length > this._inputHistorySize) {
                    this._inputHistory.shift();
                }
            }

            // ── Flam Pre‑Flag ─────────────────────────────────────────
            if (this._flamDetectEnabled && !this._pendingFlam) {
                if (timeSinceLast < this._flamWindowMs &&
                    isAboveThreshold && !this._wasAboveThreshold) {
                    this._pendingFlam = true;
                }
            }
            // ... later in the method ...
            /* remember state for next frame */

            // Always update state
            this._wasAboveThreshold = isAboveThreshold;

            /* sustained-input timers */
            if (isAboveThreshold) {
                this._sustainedInputTimer += dtMs;
                this._sustainedGraceTimer = this._sustainedGraceDuration;
            }
            else if (this._sustainedInputTimer > 0) {
                this._sustainedGraceTimer -= dtMs;
                if (this._sustainedGraceTimer <= 0)
                    this._sustainedInputTimer = 0;
            }

            /* hold start / end triggers */
            const wasActive = this._sustainedActive;
            this._sustainedActive = (this._sustainedInputTimer >= this._sustainedThresholdMs);

            if (this._sustainedActive && !wasActive)
                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnSustainedInputStart);

            if (!this._sustainedActive && wasActive)
                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnSustainedInputEnd);

            /* push level into history for trend tests */
            this._volumeHistory.push(this._audioLevel);
            if (this._volumeHistory.length > this._trendWindowSamples)
                this._volumeHistory.shift();

            /* helpers */
            if (this._sustainedInputTimer > 0 || this._volumeHistory.length > 0)
                this._updateVolumeTrend();

            this._updateSmoothing();
            this._updateCalibration();
            this._adaptiveThresholdUpdate(dtMs);

        }

        _recomputeTrendSamples() {
            const dtMs = (this._runtime ? this._runtime.dt * 1000 : 16.67);
            this._trendWindowSamples = Math.max(1, Math.round(this._trendWindowMs / dtMs));
        }

        _updateVolumeTrend() {
            /* Sync sample count with current windowMs */
            this._recomputeTrendSamples();
            const HISTORY_LENGTH = this._trendWindowSamples;   // derived sample count

            /* Keep just the most-recent HISTORY_LENGTH samples */
            if (this._volumeHistory.length > HISTORY_LENGTH)
                this._volumeHistory = this._volumeHistory.slice(-HISTORY_LENGTH);

            /* Not enough data yet → reset state & exit */
            if (this._volumeHistory.length < HISTORY_LENGTH) {
                if (this._trendState !== 0)
                    this._trendState = 0;
                return;
            }

            /* Split window in half and compare averages */
            const half = HISTORY_LENGTH >> 1;                  // same as /2
            const firstHalf = this._volumeHistory.slice(0, half);
            const secondHalf = this._volumeHistory.slice(half);

            const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / half;
            const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / half;
            const diff = avgSecond - avgFirst;

            const oldTrend = this._trendState;
            const thresh = this._trendDiffDb;                // adjustable dB

            if (diff > thresh) {
                this._trendState = 1;                          // crescendo
                if (oldTrend !== 1)
                    this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnCrescendo);
            }
            else if (diff < -thresh) {
                this._trendState = -1;                         // decrescendo
                if (oldTrend !== -1)
                    this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnDecrescendo);
            }
            else {
                this._trendState = 0;
            }
        }

        _updateSmoothing() {
            if (this._smoothingLevel === 0) {
                this._smoothedLevel = this._audioLevel;
                return;
            }

            this._smoothingHistory.push(this._audioLevel);
            if (this._smoothingHistory.length > this._smoothingHistorySize) {
                this._smoothingHistory.shift();
            }

            // Weighted average with more weight on recent samples
            let weightSum = 0;
            let valueSum = 0;
            for (let i = 0; i < this._smoothingHistory.length; i++) {
                const weight = (i + 1) / this._smoothingHistory.length;
                weightSum += weight;
                valueSum += this._smoothingHistory[i] * weight;
            }

            const targetLevel = valueSum / weightSum;
            const smoothingFactor = 1 - this._smoothingLevel;
            this._smoothedLevel = this._smoothedLevel * this._smoothingLevel + targetLevel * smoothingFactor;
        }

        _updateCalibration() {
            if (!this._isCalibrating) return;

            const now = performance.now();
            const elapsed = now - this._calibrationStartTime;

            // ── sample every tick ───────────────────────────────
            if (Number.isFinite(this._audioLevel) && this._audioLevel > -100) {
                this._calibrationSamples.push(this._audioLevel);

                if (this._easyCalibrate) {
                    (this._calibrationPhase === 0 ? this._quietSamples : this._loudSamples)
                        .push(this._audioLevel);
                }
            }

            // ── Easy-Cal flow ───────────────────────────────────
            if (this._easyCalibrate) {
                if (this._calibrationPhase === 0 && elapsed >= this._easyQuietMs) {
                    this._calibrationPhase = 1;
                    this._calibrationStartTime = now;
                    this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnEasyCalibrationLoud);
                    return;
                }
                if (this._calibrationPhase === 1 && elapsed >= this._easyLoudMs) {
                    this._completeCalibration();
                }
                return;
            }

            // ── legacy StartCalibration flow ────────────────────
            if (elapsed >= this._calibrationDuration) {
                this._completeCalibration();
            }
        }


        _completeCalibration() {
            // ── Easy-Calibrate summary ─────────────────────────────
            if (this._easyCalibrate) {
                this._easyCalibrate = false;

                const median = arr => {
                    const s = [...arr].sort((a, b) => a - b);
                    return s[Math.floor(s.length / 2)];
                };
                const pct90 = arr => {
                    const s = [...arr].sort((a, b) => a - b);
                    return s[Math.floor(s.length * 0.9)];
                };

                if (!this._quietSamples.length || !this._loudSamples.length) {
                    console.warn("[ChromaticEngine] Easy Cal failed: need both quiet and loud data");
                    this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnCalibrationFailed);
                    return;
                }

                this._noiseFloor = median(this._quietSamples);
                this._peakLevel = pct90(this._loudSamples);

                const dyn = this._peakLevel - this._noiseFloor;
                this._suggestedThreshold = this._noiseFloor + dyn * this._thresholdPercentage;
                // continue to legacy logging + trigger below
            }

            this._isCalibrating = false;


            // fall-backs if user ignored instructions
            const qArr = this._quietSamples.length ? this._quietSamples : this._calibrationSamples;
            const dyn = this._peakLevel - this._noiseFloor;
            if (dyn < 4 || !Number.isFinite(dyn)) {
                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnCalibrationFailed);
                return;
            }


            this._suggestedThreshold = this._noiseFloor + dyn * this._thresholdPercentage;
            this._suggestedMinDb = this._noiseFloor;
            this._suggestedMaxDb = this._peakLevel;

            this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnCalibrationComplete);
            // Reset state for clean start
            this._wasAboveThreshold = false;
            this._lastTriggerTime = 0;
            this._pendingFlam = false;
            this._sustainedInputTimer = 0;
            this._sustainedGraceTimer = 0;
        }


        _getNormalizedVolume(useSmoothed = false) {
            const level = useSmoothed ? this._smoothedLevel : this._audioLevel;
            const normalized = (level - this._volumeMin) / (this._volumeMax - this._volumeMin);
            return Math.max(0, Math.min(1, normalized));
        }

        _getVolumeBand() {
            const level = this._audioLevel;
            if (level < this._quietThreshold) return "silent";
            if (level < this._mediumThreshold) return "quiet";
            if (level < this._loudThreshold) return "medium";
            return "loud";
        }

        // Add this as a method in your instance class (not using proto syntax)
        _adaptiveThresholdUpdate(dtMs) {
            if (!this._adaptiveThreshEnabled) return;

            const now = performance.now();
            const idle = now - this._lastTriggerTime;

            if (idle > this._quietTimeMs) {
                this._noiseRecalcTimer += dtMs;

                if (this._noiseRecalcTimer >= this._noiseSampleMs) {
                    const newFloor = this._median(this._recentLevels);
                    if (Math.abs(newFloor - this._noiseFloor) > 2) {
                        this._noiseFloor = newFloor;
                        this._audioThreshold =
                            newFloor + (this._peakLevel - newFloor) * this._thresholdPercentage;
                    }
                    this._noiseRecalcTimer = 0;
                }
            }
            else {
                this._noiseRecalcTimer = 0;
            }
        }
        _computeDebounceFromBpm(bpm) {
            // Convert BPM to milliseconds between beats
            // Using 1/8th note as minimum debounce interval
            const msPerBeat = 60000 / bpm;
            return Math.max(20, Math.min(300, msPerBeat / 8));
        }
        // Add this helper method too (as a class method)
        _median(arr) {
            if (arr.length === 0) return 0;
            const sorted = arr.slice().sort((a, b) => a - b);
            const mid = Math.floor(sorted.length / 2);
            return sorted.length % 2 !== 0
                ? sorted[mid]
                : (sorted[mid - 1] + sorted[mid]) / 2;
        }

        _saveToJson() {
            return {};
        }

        _loadFromJson(o) { }

    };
}