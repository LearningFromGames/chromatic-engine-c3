"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.ChromaticV20_ChromaticEngine.Exps = {
		GetAudioLevel() {
			return this._audioLevel || -60;
		},
		IsAudioActive() {
			return (this._audioLevel > this._audioThreshold) ? 1 : 0;
		},
		Double(number) {
			return number * 2;
		},
		GetVersion() {
			return this._version;
		},
		GetChartName() {
			if (this._chart && this._chart.metadata) {
				return this._chart.metadata.songName;
			}
			return "";
		},
		GetArtist() {
			if (this._chart && this._chart.metadata) {
				return this._chart.metadata.artist;
			}
			return "";
		},
		GetDifficulty() {
			if (this._chart && this._chart.metadata) {
				return this._chart.metadata.difficulty;
			}
			return "";
		},
		GetBPM() {
			// Returns the BPM from the *first* timing point.
			// We'll handle multiple BPM changes later.
			if (this._chart && this._chart.timing && this._chart.timing.timingPoints && this._chart.timing.timingPoints.length > 0) {
				return this._chart.timing.timingPoints[0].bpm;
			}
			return 0;
		},
		GetTotalNotes() {
			if (this._chart && this._chart.notes) {
				return this._chart.notes.length;
			}
			return 0;
		}
	};
}