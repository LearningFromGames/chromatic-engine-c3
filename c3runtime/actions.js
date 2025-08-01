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
    this._trendWindowMs   = Math.max(50, windowMs);    // clamp ≥ 50 ms
    this._trendDiffDb     = Math.max(1,  diffDb);      // clamp ≥ 1 dB
    this._recomputeTrendSamples();                     // recalc sample window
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
                    const bpm = this._chart.timing.timingPoints[0].bpm;
                    this._debounceMs = this._computeDebounceFromBpm(bpm);
                    console.log(`[ChromaticEngine] Auto-set debounce to ${this._debounceMs} ms (BPM ${bpm})`);
                }
                /* === END AUTO-DEBOUNCE === */
                /* ===== Set BPM manually (re-computes debounce) ===== */
                SetDebounceBPM(bpm)
                {
                    // Treat this like “auto”, but BPM supplied by the user
                    this._debounceMode = "auto";
                    this._manualBpm = Math.max(20, bpm);          // store if you need it later
                    this._debounceMs = this._computeDebounceFromBpm(bpm);

                    console.log(
                        `[ChromaticEngine] Debounce set from MANUAL BPM ${bpm} → ${this._debounceMs} ms`
                    );
                }

                console.log(`Successfully loaded chart! Tag: ${tag}, Song Name: ${this._chart.metadata.songName}`);
                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnChartLoaded, tag);
            } catch (error) {
                console.error(`Error loading or parsing chart '${chartUrl}': ${error}`);
                this._trigger(C3.Plugins.Chromatic_ChromaticEngine.Cnds.OnChartFailed, tag);
            }
        },
        ConfigureAudioMonitor(audioObjectName, analyserTag, thresholdDb) {
            this._audioThreshold = thresholdDb;
            console.log(`[ChromaticEngine] Audio monitor configured: threshold @ ${thresholdDb}dB`);
        },
        // ── Every-tick audio push (unit-safe) ─────────────────────────────
        SetAudioLevel(level) {
            /* 1) Guard against NaN/∞ */
            if (!Number.isFinite(level)) { this._audioLevel = -100; return; }

            /* 2) Normal case: analyser already returns dBFS (≤0) */
            if (level <= 0 && level >= -120)
                this._audioLevel = level;

            /* 3) Convenience: treat 0-1 as linear amplitude */
            else if (level >= 0 && level <= 1)
                this._audioLevel = 20 * Math.log10(Math.max(level, 1e-6));

            /* 4) Anything else is nonsense → clamp & warn */
            else {
                console.warn(`[ChromaticEngine] Unexpected audio level ${level}; clamped`);
                this._audioLevel = -100;
            }

            /* 5) (leave the calibration-sampling block exactly as it is) */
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
        },
        ResumeMonitoring() {
            this._isPaused = false;
        },
        SetAudioThreshold(db) {
            this._audioThreshold = db;
        }
    };
}