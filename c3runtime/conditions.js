"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.ChromaticV20_ChromaticEngine.Cnds = {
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