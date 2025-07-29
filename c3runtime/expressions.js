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
			// Return the version property we stored on the instance.
			return this._version;
		}
	};
}