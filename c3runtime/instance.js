"use strict";
{
    const C3 = globalThis.C3;

    C3.Plugins.Chromatic_ChromaticEngine.Instance = class ChromaticEngineInstance extends globalThis.ISDKInstanceBase {
        constructor() {
            super();
            // Slope-based onset detection
            this._previousLevel = -100;  // Last frame's audio level
            this._slopeThreshold = 15;   // dB/second rise to trigger
            this._slopeHistory = [];     // Recent slopes for smoothing
            this._slopeHistorySize = 3;  // Average over 3 frames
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
            this._debounceMode = "auto";     // "auto" | "manual"


            this._thresholdPercentage = 0.5;  // Default 50% into dynamic range
            this._runtime = this.runtime;
            this._version = "1.0.0.0";
            this._chart = null;
            this._audioThreshold = -40;
            this._audioLevel = -60;
            this._wasAboveThreshold = false;
            this._initializationTimer = 500; // Using milliseconds now for easier clamping
            this._isReadyForAudioCheck = false;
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
            this._trendState = 0;
            const properties = this._getInitProperties();
            if (properties) { }
            this._setTicking(true);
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

            // sample-dedupe guard (leave it even without overlay)
            this._lastSampleTick = -1;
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


        }

        _release() {
            super._release();
        }
        _computeDebounceFromBpm(bpm) {
            // Quarter-note = 60000 / bpm
            // 32nd-note  = quarter / 8  ( = 1/8 beat )
            // Use 80 % of that for safety.
            const d = (60000 / bpm) / 8 * 0.8;
            // Clamp to sane limits
            return Math.round(Math.max(20, Math.min(200, d)));
        }

        _tick() {
            if (this._isPaused)
                return;

            /* dt bookkeeping */
            const dt = this._runtime.dt;
            const dtMs = dt * 1000;

            /* 500 ms start-up delay to ignore init noise */
            if (!this._isReadyForAudioCheck) {
                this._initializationTimer = Math.max(0, this._initializationTimer - dtMs);
                if (this._initializationTimer <= 0) {
                    this._isReadyForAudioCheck = true;
                    console.log("[ChromaticEngine] Audio monitoring is now active.");
                    this._wasAboveThreshold = true;          // block first rise
                }
                return;
            }

            /* Hysteresis (+1 dB) + debounce */
            const isAbove = this._audioLevel > (this._audioThreshold + 1);
            // Also check slope trigger
            let slopeTrigger = false;
            if (this._useSlopeDetection && this._currentSlope !== undefined) {
                // Trigger if:
                // 1. Slope exceeds threshold (sharp attack)
                // 2. We're at least within 20dB of threshold (avoid noise)
                // 3. We're not already above threshold (avoid double-triggers)
                slopeTrigger = this._currentSlope > this._slopeThreshold &&
                    this._audioLevel > (this._audioThreshold - 20) &&
                    !isAbove;
            }
            const now = performance.now();

            if ((isAbove || slopeTrigger) && !this._wasAboveThreshold &&
                (now - this._lastTriggerTime) > this._debounceMs) {
                this._lastTriggerTime = now;

                /* bookkeeping for expressions */
                this._lastInputTime = now;
                this._lastInputVolume = this._audioLevel;

                this._inputTimeHistory.push(now);
                // Log what triggered it (useful for debugging)
                if (slopeTrigger && !isAbove) {
                    console.log(`[ChromaticEngine] Slope trigger! Slope: ${this._currentSlope.toFixed(1)} dB/s`);
                }
                while (this._inputTimeHistory.length &&
                    now - this._inputTimeHistory[0] > 2000) {
                    this._inputTimeHistory.shift();
                }

                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnAudioThresholdCrossed);

                // REPLACE THIS SECTION with enhanced version below
                this._inputHistory.push({
                    time: now,
                    volume: this._audioLevel,
                    sustained: false,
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

            /* remember state for next frame */
            this._wasAboveThreshold = isAbove;

            /* sustained-input timers */
            if (isAbove) {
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
            this._phase = "idle";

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
        }


        _getNormalizedVolume(useSmoothed = false) {
            const level = useSmoothed ? this._smoothedLevel : this._audioLevel;
            const normalized = (level - this._volumeMin) / (this._volumeMax - this._volumeMin);
            return Math.max(0, Math.min(1, normalized));
        }

        _getVolumeBand() {
            const normalized = this._getNormalizedVolume();
            if (normalized < 0.1) return "silent";
            if (normalized < 0.3) return "quiet";
            if (normalized < 0.7) return "medium";
            return "loud";
        }



        _saveToJson() {
            return {};
        }

        _loadFromJson(o) { }
    };
}