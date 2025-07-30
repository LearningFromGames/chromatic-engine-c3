"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.ChromaticV20_ChromaticEngine.Cnds = {
		OnAudioThresholdCrossed() {
			return true; // It's a trigger
		},
		IsLargeNumber(number) {
			return number > 100;
		},

		IsReady() {
			return true;
		},

		OnChartLoaded(tag) {
			return true; // Triggers are always true
		},

		OnChartFailed(tag) {
			return true; // Triggers are always true
		}
	};
}