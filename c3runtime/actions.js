"use strict";
{
    const C3 = globalThis.C3;
    C3.Plugins.ChromaticV20_ChromaticEngine.Acts = {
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
            this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnEasyCalibrationQuiet);
        },

        StopCalibration() {
            if (this._isCalibrating) {
                this._completeCalibration();
            }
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
                console.log(`Successfully loaded chart! Tag: ${tag}, Song Name: ${this._chart.metadata.songName}`);
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnChartLoaded, tag);
            } catch (error) {
                console.error(`Error loading or parsing chart '${chartUrl}': ${error}`);
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnChartFailed, tag);
            }
        },
        ConfigureAudioMonitor(audioObjectName, analyserTag, thresholdDb) {
            this._audioThreshold = thresholdDb;
            console.log(`[ChromaticEngine] Audio monitor configured: threshold @ ${thresholdDb}dB`);
        },
        SetAudioLevel(level) {
            this._audioLevel = level;

            if (this._isCalibrating && this._runtime.tickCount !== this._lastSampleTick) {
                if (Number.isFinite(level) && level > -100) {
                    this._calibrationSamples.push(level);
                    this._lastSampleTick = this._runtime.tickCount;

                    if (this._easyCalibrate) {
                        (this._calibrationPhase === 0 ? this._quietSamples : this._loudSamples).push(level);
                    } else {
                        const elapsed = performance.now() - this._calibrationStartTime;
                        const quietMs = this._calibrationDuration * 0.3; // 30 % of window = quiet
                        (elapsed < quietMs ? this._quietSamples : this._loudSamples).push(level);
                    }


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
        },
        ResumeMonitoring() {
            this._isPaused = false;
        },
        SetAudioThreshold(db) {
            this._audioThreshold = db;
        }
    };
}