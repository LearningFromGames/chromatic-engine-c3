"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.ChromaticV20_ChromaticEngine.Cnds = {
		IsLargeNumber(number) {
			return number > 100;
		},

		IsReady() {
			return true;
		}
	};
}