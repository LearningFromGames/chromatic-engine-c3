"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.ChromaticV20_ChromaticEngine.Exps = {
		Double(number)
		{
			return number * 2;
		},
		GetVersion()
		{
			return this._version;
		},
		GetChartName()
		{
			// If the chart exists, return the song name. Otherwise, return an empty string.
			if (this._chart && this._chart.metadata) {
				return this._chart.metadata.songName;
			}
			return "";
		}
	};
}