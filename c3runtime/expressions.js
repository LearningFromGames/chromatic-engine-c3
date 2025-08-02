"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.Chromatic_ChromaticEngine.Exps = {
		GetAudioLevel() {
			return this._audioLevel || -60;
		},
		IsAudioActive() {
			return (this._audioLevel > this._audioThreshold) ? 1 : 0;
		},
		GetVersion() {
			return this._version;
		},
		GetChartName() {
			if (this._chart && this._chart.metadata) return this._chart.metadata.songName;
			return "";
		},
		GetArtist() {
			if (this._chart && this._chart.metadata) return this._chart.metadata.artist;
			return "";
		},
		GetDifficulty() {
			if (this._chart && this._chart.metadata) return this._chart.metadata.difficulty;
			return "";
		},
		GetBPM() {
			if (this._chart && this._chart.timing && this._chart.timing.timingPoints.length > 0) return this._chart.timing.timingPoints[0].bpm;
			return 0;
		},
		GetTotalNotes() {
			if (this._chart && this._chart.notes) return this._chart.notes.length;
			return 0;
		},
		GetTimeSinceLastInput() {
			if (this._lastInputTime < 0) return -1;
			const now = performance.now();
			return (now - this._lastInputTime) / 1000;
		},
		GetInputFrequency() {
			const now = performance.now();
			while (this._inputTimeHistory.length > 0 && now - this._inputTimeHistory[0] > 2000) {
				this._inputTimeHistory.shift();
			}
			if (this._inputTimeHistory.length < 2) return 0;
			const duration = (now - this._inputTimeHistory[0]) / 1000;
			return (this._inputTimeHistory.length - 1) / duration;
		},
		GetSustainedInputDuration() {
			return this._sustainedInputTimer;
		},
		IsSustainedInput() {
			return (this._sustainedInputTimer >= this._sustainedThresholdMs) ? 1 : 0;
		},
		GetLastInputVolume() {
			return this._lastInputVolume;
		},
		// Auto-calibration expressions
		GetNoiseFloor() {
			return this._noiseFloor;
		},

		GetPeakLevel() {
			return this._peakLevel;
		},

		GetSuggestedThreshold() {
			return this._suggestedThreshold;
		},

		GetDynamicRange() {
			return this._peakLevel - this._noiseFloor;
		},

		// Visual feedback expressions
		GetNormalizedVolume() {
			return this._getNormalizedVolume(false);
		},

		GetSmoothedNormalizedVolume() {
			return this._getNormalizedVolume(true);
		},

		GetVolumeAsPercentage() {
			return Math.round(this._getNormalizedVolume(false) * 100);
		},

		GetVolumeBand() {
			return this._getVolumeBand();
		},

		MapVolumeToScale(min, max) {
			const normalized = this._getNormalizedVolume(false);
			return min + (normalized * (max - min));
		},

		// Input smoothing expressions
		GetSmoothedLevel() {
			return this._smoothedLevel;
		},
		// Easy-Calibrate progress (0–1)
		GetCalibrationProgress() {
			if (!this._isCalibrating || !this._easyCalibrate) return 0;
			const now = performance.now();
			const elapsed = now - this._calibrationStartTime;

			if (this._calibrationPhase === 0)
				return Math.min(1, elapsed / this._easyQuietMs) * 0.5;   // 0-0.5
			return 0.5 + Math.min(1, elapsed / this._easyLoudMs) * 0.5;  // 0.5-1
		},
		GetInputHistoryCount() {
			return this._inputHistory.length;
		},
		GetInputHistoryTime(index) {
			if (index < 0 || index >= this._inputHistory.length) return -1;
			return (performance.now() - this._inputHistory[index].time) / 1000;
		},
		GetInputHistoryVolume(index) {
			if (index < 0 || index >= this._inputHistory.length) return -100;
			return this._inputHistory[index].volume;
		},
		GetConfiguredLowBin() {
			return this._lowBin;
		},

		GetConfiguredHighBin() {
			return this._highBin;
		},

		GetLastInputType() {
			return this._lastInputType;
		},

		GetFrequencyBias() {
			return this._frequencyBias;
		},

		GetInputHistoryType(index) {
			if (index < 0 || index >= this._inputHistory.length) return "unknown";
			return this._inputHistory[index].inputType || "unknown";
		},
		GetCurrentSlope() {
			return this._currentSlope || 0;
		},
		// Inside C3.Plugins.Chromatic_ChromaticEngine.Exps = {
		// Add these:

		GetLatencyOffset() {
			return this._latencyOffset || 0;
		},

		GetLastInputSlope() {
			return this._lastInputSlope || 0;
		},

		GetLastInputIsFlam() {
			return this._lastInputIsFlam || 0;
		},
		// ADD BEFORE THE CLOSING };
		GetInputHistoryTimeSinceLast(index) {
			if (index < 0 || index >= this._inputHistory.length) return -1;
			return this._inputHistory[index].timeSinceLast || -1;
		},
		GetInputHistoryIsSustained(index) {
			if (index < 0 || index >= this._inputHistory.length) return 0;
			return this._inputHistory[index].sustained ? 1 : 0;
		},
		GetCurrentLevel() {
			return this._audioLevel || -60;
		},
		GetCurrentThreshold() {
			return this._audioThreshold || -40;
		},
		GetDetectionMode() {
			return this._detectionMode || "standard";
		},
		GetDebounceTime() {
			return this._debounceMs || 120;
		},
		GetLastTriggerTime() {
			if (this._lastTriggerTime === 0) return -1;
			return performance.now() - this._lastTriggerTime;
		}
	};
}