"use strict";
{
    const C3 = globalThis.C3;

    C3.Plugins.ChromaticV20_ChromaticEngine.Instance = class ChromaticEngineInstance extends globalThis.ISDKInstanceBase {
        constructor() {
            super();
            this._runtime = this.runtime;
            this._version = "20.0.0.0";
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
            this._calibrationSampleCounter = 0;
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
        }

        _release() {
            super._release();
        }

        _tick() {
            if (this._isPaused) return;
            const dt = this._runtime.dt;
            const dtMs = dt * 1000;

            if (!this._isReadyForAudioCheck) {
                this._initializationTimer = Math.max(0, this._initializationTimer - dtMs);
                if (this._initializationTimer <= 0) {
                    this._isReadyForAudioCheck = true;
                    console.log("[ChromaticEngine] Audio monitoring is now active.");
                    // Always start with true to prevent initial trigger
                    this._wasAboveThreshold = true;
                }
                return;
            }
            const isAbove = this._audioLevel > this._audioThreshold;

            if (isAbove && !this._wasAboveThreshold) {
                const now = performance.now();
                this._lastTriggerTime = now;
                this._lastInputTime = now;
                this._lastInputVolume = this._audioLevel;
                this._inputTimeHistory.push(now);
                while (this._inputTimeHistory.length > 0 && now - this._inputTimeHistory[0] > 2000) {
                    this._inputTimeHistory.shift();
                }
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnAudioThresholdCrossed);
            }

            if (isAbove) {
                this._sustainedInputTimer += dtMs;
                this._sustainedGraceTimer = this._sustainedGraceDuration;
                this._volumeHistory.push(this._audioLevel);
            } else {
                if (this._sustainedInputTimer > 0) {
                    if (this._sustainedGraceTimer > 0) {
                        this._sustainedGraceTimer -= dtMs;
                        this._volumeHistory.push(this._audioLevel);
                    } else {
                        // CORRECTED: Smarter history clearing.
                        const RETAIN_SAMPLES = 10;
                        this._sustainedInputTimer = 0;
                        this._trendState = 0;

                        this._volumeHistory = this._volumeHistory.slice(-RETAIN_SAMPLES);

                    }
                }
            }
            this._wasAboveThreshold = isAbove;

            if (this._sustainedInputTimer > 0 || this._volumeHistory.length > 0) {
                this._updateVolumeTrend();
            }
            // Add these lines at the end of _tick(), before the closing brace
            this._updateSmoothing();
            this._updateCalibration();
        }

        _updateVolumeTrend() {
            const HISTORY_LENGTH = 30;
            if (this._volumeHistory.length > HISTORY_LENGTH) {
                this._volumeHistory = this._volumeHistory.slice(-HISTORY_LENGTH);
            }
            if (this._volumeHistory.length < HISTORY_LENGTH) {
                if (this._trendState !== 0) {
                    this._trendState = 0;
                }
                return;
            }
            const firstHalf = this._volumeHistory.slice(0, Math.floor(HISTORY_LENGTH / 2));
            const secondHalf = this._volumeHistory.slice(Math.floor(HISTORY_LENGTH / 2));
            if (firstHalf.length === 0 || secondHalf.length === 0) {
                return;
            }
            const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
            const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
            const diff = avgSecond - avgFirst;
            const oldTrend = this._trendState;
            if (diff > 2) {
                this._trendState = 1;
                if (oldTrend !== 1) {
                    this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnCrescendo);
                }
            } else if (diff < -2) {
                this._trendState = -1;
                if (oldTrend !== -1) {
                    this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnDecrescendo);
                }
            } else {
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

            // Only collect samples every 3rd tick to allow audio level to update
            this._calibrationSampleCounter++;
            if (this._calibrationSampleCounter % 3 === 0) {
                this._calibrationSamples.push(this._audioLevel);
            }

            if (elapsed >= this._calibrationDuration) {
                console.log(`[DEBUG] Total samples: ${this._calibrationSamples.length}`);
                console.log(`[DEBUG] First 10 samples:`, this._calibrationSamples.slice(0, 10));
                this._completeCalibration();
            }
        }
        _completeCalibration() {
            this._isCalibrating = false;

            if (this._calibrationSamples.length === 0) {
                console.warn("[ChromaticEngine] Calibration failed: no samples collected");
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnCalibrationFailed);
                return;
            }

            // Sort samples to find percentiles
            const sorted = [...this._calibrationSamples].sort((a, b) => a - b);

            // Noise floor = 25th percentile (representing quiet moments)
            const noiseIndex = Math.floor(sorted.length * 0.25);
            this._noiseFloor = sorted[noiseIndex];

            // Peak level = 95th percentile (avoiding outliers)
            const peakIndex = Math.floor(sorted.length * 0.95);
            this._peakLevel = sorted[peakIndex];

            // Suggested threshold = noise floor + 30% of dynamic range
            const dynamicRange = this._peakLevel - this._noiseFloor;
            this._suggestedThreshold = this._noiseFloor + (dynamicRange * 0.3);

            // Sanity checks
            if (dynamicRange < 6) {
                console.warn("[ChromaticEngine] Low dynamic range detected. Environment may be too quiet or too noisy.");
            }

            console.log(`[ChromaticEngine] Calibration complete:
        Noise Floor: ${this._noiseFloor.toFixed(1)} dB
        Peak Level: ${this._peakLevel.toFixed(1)} dB
        Suggested Threshold: ${this._suggestedThreshold.toFixed(1)} dB
        Dynamic Range: ${dynamicRange.toFixed(1)} dB`);

            this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnCalibrationComplete);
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