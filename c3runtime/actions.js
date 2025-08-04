"use strict";
{
    const C3 = globalThis.C3;
    C3.Plugins.Chromatic_ChromaticEngine.Acts = {

        // Auto-calibration actions
        StartCalibration(duration = 3) {
            this._isCalibrating = true;
            this._calibrationStartTime = performance.now();
            this._calibrationDuration = duration * 1000;
            this._calibrationSamples = [];
            this._quietSamples = [];  // Reset phase arrays
            this._loudSamples = [];
            console.log(`[ChromaticEngine] Starting ${duration}s calibration...`);
        },
        SetThresholdPercentage(percentage) {
            this._thresholdPercentage = Math.max(0.1, Math.min(0.9, percentage));
            console.log(`[ChromaticEngine] Threshold percentage set to ${(this._thresholdPercentage * 100).toFixed(0)}%`);
        },
        // ---------- Easy Calibrate ----------
        EasyCalibrate(quietSec = 1, loudSec = 2) {
            this._easyCalibrate = true;
            this._isCalibrating = true;
            this._calibrationPhase = 0;                 // quiet first
            this._easyQuietMs = quietSec * 1000;
            this._easyLoudMs = loudSec * 1000;
            this._calibrationStartTime = performance.now();
            this._calibrationSamples = [];
            this._quietSamples = [];
            this._loudSamples = [];
            console.log(`[ChromaticEngine] Easy Calibrate – ${quietSec}s quiet → ${loudSec}s loud`);
            this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnEasyCalibrationQuiet);
        },

        StopCalibration() {
            if (this._isCalibrating) {
                this._completeCalibration();
            }
        },
        SetDynamicShiftDetector(windowMs = 500, diffDb = 2) {
            this._trendWindowMs = Math.max(50, windowMs);    // clamp ≥ 50 ms
            this._trendDiffDb = Math.max(1, diffDb);      // clamp ≥ 1 dB
            this._recomputeTrendSamples();                     // recalc sample window
        },
        SetSlopeDetection(enabled, threshold) {
            this._useSlopeDetection = (enabled === "enabled");
            if (threshold !== undefined) {
                this._slopeThreshold = Math.max(5, Math.min(50, threshold));
            }
            console.log(`[ChromaticEngine] Slope detection: ${this._useSlopeDetection ? 'ON' : 'OFF'}, threshold: ${this._slopeThreshold} dB/s`);
        },

        // ───── Sustained hold time in milliseconds ─────
        SetSustainedHoldTimeMs(ms = 150) {
            this._sustainedThresholdMs = Math.max(30, ms);     // clamp ≥ 30 ms
        },

        // ───── Sustained hold time in musical beats ─────
        SetSustainedHoldTimeBeats(beats = 2, bpm = 120) {
            const ms = (60000 / bpm) * beats;                  // beats → ms
            this._sustainedThresholdMs = Math.max(30, ms);
        },
        ApplySuggestedThreshold() {
            this._audioThreshold = this._suggestedThreshold;
            // Reset all relevant state for clean start
            this._wasAboveThreshold = false;
            this._lastTriggerTime = 0;
            this._pendingFlam = false;
            this._sustainedInputTimer = 0;
            this._sustainedGraceTimer = 0;
            this._sustainedActive = false;
            this._recentLevels = [];
            this._slopeHistory = [];
            this._volumeHistory = [];
            console.log(`[ChromaticEngine] Applied suggested threshold: ${this._suggestedThreshold.toFixed(1)} dB`);
        },

        // Visual feedback actions
        SetVolumeRange(minDb, maxDb) {
            this._volumeMin = minDb;
            this._volumeMax = maxDb;
        },

        // Input smoothing actions
        SetSmoothingLevel(level) {
            this._smoothingLevel = Math.max(0, Math.min(1, level));
            if (level === 0) {
                this._smoothingHistory = [];
            }
        },

        async LoadChart(chartUrl, tag) {
            const projectFileUrl = await this._runtime.assets.getProjectFileUrl(chartUrl);
            try {
                const response = await fetch(projectFileUrl);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const chartData = await response.json();
                this._chart = chartData;

                /* === AUTO-DEBOUNCE === */
                if (this._debounceMode === "auto"
                    && this._chart?.timing?.timingPoints?.length) {
                    const bpm = this._chart.timing.timingPoints[0].bpm || 120;
                    this._debounceMs = this._computeDebounceFromBpm(bpm);
                    console.log(`[ChromaticEngine] Auto-set debounce to ${this._debounceMs} ms (BPM ${bpm})`);
                }
                /* === END AUTO-DEBOUNCE === */

                console.log(`Successfully loaded chart! Tag: ${tag}, Song Name: ${this._chart.metadata.songName}`);
                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnChartLoaded, tag);
            } catch (error) {
                console.error(`Error loading or parsing chart '${chartUrl}': ${error}`);
                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnChartFailed, tag);
            }
        },

        // THIS GOES OUTSIDE/AFTER LoadChart, as its own action:
        SetDebounceBPM(bpm) {
            // Treat this like "auto", but BPM supplied by the user
            this._debounceMode = "manual";  // Changed from "auto" since user is setting it
            this._manualBpm = Math.max(20, bpm);
            this._debounceMs = this._computeDebounceFromBpm(bpm);

            console.log(
                `[ChromaticEngine] Debounce set from MANUAL BPM ${bpm} → ${this._debounceMs} ms`
            );
        },

        // And add this new action too:
        SetDebounceMs(milliseconds) {
            this._debounceMode = "manual";
            this._debounceMs = Math.max(20, Math.min(300, milliseconds));
            console.log(`[ChromaticEngine] Debounce set directly to ${this._debounceMs}ms`);
        },


        // ── Every-tick audio push (unit-safe) ─────────────────────────────
SetAudioLevel(level) {
    // Update the last update time regardless of mode
    this._lastExternalLevelUpdate = performance.now();
    this._hasWarnedAboutAudioLevel = false;
    
    // Ignore actual level setting if in worklet mode
    if (this._captureMode === "worklet") return;

            const MIN_DBFS = -100;
            const MIN_AMPLITUDE = 1e-5; // This equals -100 dB

            // Guard against weird values
            if (!Number.isFinite(level)) {
                this._audioLevel = MIN_DBFS;
                return;
            }

            // Smart detection: positive = amplitude, negative = dBFS
            if (level > 0 && level <= 1) {
                // It's amplitude! But clamp it first to avoid log10(0)
                const safe = Math.max(level, MIN_AMPLITUDE);
                this._audioLevel = 20 * Math.log10(safe);
            }
            else if (level === 0) {
                // Silence = noise floor, not infinity!
                this._audioLevel = MIN_DBFS;
            }
            else if (level <= 0 && level >= -120) {
                // Already dBFS
                this._audioLevel = level;
            }
            else {
                console.warn(`[ChromaticEngine] Weird audio level: ${level}`);
                this._audioLevel = MIN_DBFS;
            }

            // Final safety clamp
            this._audioLevel = Math.max(MIN_DBFS, Math.min(0, this._audioLevel));

            this._lastExternalLevelUpdate = performance.now();
            this._hasWarnedAboutAudioLevel = false;

            // Track recent levels for adaptive threshold
            if (this._isReadyForAudioCheck) {
                this._recentLevels.push(this._audioLevel);
                if (this._recentLevels.length > 100) {
                    this._recentLevels.shift();
                }
            }

            // Calculate slope (rate of change)
            if (this._isReadyForAudioCheck && this._useSlopeDetection) {
                const dt = this._runtime.dt;
                if (dt > 0 && this._previousLevel > -100) {
                    const slope = (this._audioLevel - this._previousLevel) / dt;

                    // Add to history for smoothing
                    this._slopeHistory.push(slope);
                    if (this._slopeHistory.length > this._slopeHistorySize) {
                        this._slopeHistory.shift();
                    }

                    // Calculate average slope
                    const avgSlope = this._slopeHistory.reduce((a, b) => a + b, 0) / this._slopeHistory.length;

                    // Store for threshold checking in _tick()
                    this._currentSlope = avgSlope;
                }
            }

            this._previousLevel = this._audioLevel;
            // Keep your existing calibration code here
            if (this._isCalibrating && this._isReadyForAudioCheck) {
                this._calibrationSamples.push(this._audioLevel);

                if (this._easyCalibrate) {
                    (this._calibrationPhase === 0 ? this._quietSamples : this._loudSamples)
                        .push(this._audioLevel);
                }
            }
        },
        LogInputLatency() {
            if (this._lastTriggerTime === 0) {
                console.warn("[ChromaticEngine] LogInputLatency called without a recent trigger.");
                return;
            }
            const now = performance.now();
            const latency = now - this._lastTriggerTime;
            console.log(`%c[ChromaticEngine] Input Latency: ${latency.toFixed(2)}ms`, "color: #00ff00; font-weight: bold;");
            this._lastTriggerTime = 0;
        },
        SetSustainedGracePeriod(duration) {
            this._sustainedGraceDuration = duration;
        },

        PauseMonitoring() {
            this._isPaused = true;
            this._wasAboveThreshold = false;
            this._sustainedInputTimer = 0;
            this._sustainedGraceTimer = 0;  // Also reset grace timer

        },
        // Inside C3.Plugins.Chromatic_ChromaticEngine.Acts = {
        // Add these new actions:

        FastTriggerMode(enable) {
            this._fastTriggerMode = (enable === "enabled");
        },

        SetDebounceMode(mode) {
            this._debounceMode = mode;
        },

        EnableAdaptiveThreshold(enable) {
            this._adaptiveThreshEnabled = (enable === "enabled");
        },

        SetQuietTime(ms) {
            const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
            this._quietTimeMs = clamp(ms, 200, 10000);
        },

        SetNoiseSample(ms) {
            const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
            this._noiseSampleMs = clamp(ms, 200, 10000);
        },

        EnableFlamDetection(enable) {
            this._flamDetectEnabled = (enable === "enabled");
        },

        SetFlamWindow(ms) {
            const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
            this._flamWindowMs = clamp(ms, 10, 200);
        },

        SetTypeCutoff(hz) {
            const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
            this._typeCutoffHz = clamp(hz, 300, 4000);
        },

        SetLatencyOffset(ms) {
            this._latencyOffset = ms;
        },

        SetMode(mode) {
            switch (mode) {
                case "fast":
                    this.FastTriggerMode("enabled");
                    this.SetDebounceMode("soft");
                    this._debounceMs = 20;
                    this._useSlopeDetection = true;
                    this._slopeThreshold = 10;
                    break;

                case "analyze":
                    this.FastTriggerMode("disabled");
                    this.SetDebounceMode("strict");
                    this._debounceMs = 120;
                    this._useSlopeDetection = true;
                    this._slopeThreshold = 20;
                    break;

                default: // smooth
                    this.FastTriggerMode("disabled");
                    this.SetDebounceMode("strict");
                    this._debounceMs = 100;
                    this._useSlopeDetection = false;
                    this._slopeThreshold = 15;
            }
        },
        ResumeMonitoring() {
            this._isPaused = false;
        },
        SetAudioThreshold(db) {
            this._audioThreshold = db;
        },
        SetDetectionMode(mode) {
            switch (mode) {
                case "standard":
                    this._lowBin = 20;
                    this._highBin = 160;
                    break;
                case "percussion":
                    this._lowBin = 40;
                    this._highBin = 240;
                    break;
                case "vocal":
                    this._lowBin = 8;
                    this._highBin = 80;
                    break;
            }
            this._detectionMode = mode;
            console.log(`[ChromaticEngine] Detection mode set to ${mode}`);
        },

        AnalyzeFrequencyBias(lowFreq, highFreq) {
            const lowEnergy = Math.max(0, lowFreq);
            const highEnergy = Math.max(0, highFreq);
            const total = lowEnergy + highEnergy;

            if (total > 0.01) {
                const highRatio = highEnergy / total;

                if (highRatio > 0.7) {
                    this._lastInputType = "clap";
                } else if (highRatio < 0.3) {
                    this._lastInputType = "voice";
                } else {
                    this._lastInputType = "mixed";
                }

                this._frequencyBias = highRatio;
            }
        },
        SetVolumeBands(quietThreshold, mediumThreshold, loudThreshold) {
            this._quietThreshold = quietThreshold;
            this._mediumThreshold = mediumThreshold;
            this._loudThreshold = loudThreshold;
        }
    };
}