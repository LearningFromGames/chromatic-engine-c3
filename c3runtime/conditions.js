"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.Chromatic_ChromaticEngine.Cnds = {
		OnAudioThresholdCrossed() {
			return true;
		},
		OnChartLoaded(tag) {
			return true;
		},
		OnChartFailed(tag) {
			return true;
		},
		IsMonitoringPaused() {
			return this._isPaused;
		},
		OnCrescendo() {
			return true;
		},
		OnDecrescendo() {
			return true;
		},
		IsCalibrating() {
			return this._isCalibrating;
		},
		OnSustainedInputStart() {              // fires once when hold begins
			return true;
		},

		OnSustainedInputEnd() {                // fires once when hold ends
			return true;
		},
		OnCalibrationComplete() {
			return true; // Trigger
		},
		OnEasyCalibrationQuiet() { return true; },
		OnEasyCalibrationLoud() { return true; },

		OnCalibrationFailed() {
			return true; // Trigger
		}
	};
}