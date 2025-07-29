"use strict";
{
	const C3 = globalThis.C3;
	C3.Plugins.ChromaticV20_ChromaticEngine.Instance = class ChromaticEngineInstance extends C3.SDKInstanceBase
	{
		constructor(inst, properties)
		{
			super(inst);

			this._testProperty = 0;
			if (properties)
			{
				this._testProperty = properties[0];
			}
		}
		
		Release()
		{
			super.Release();
		}

		GetTestProperty()
		{
			return this._testProperty;
		}
		
		SaveToJson()
		{
			return {
				"testProperty": this._testProperty
			};
		}
		
		LoadFromJson(o)
		{
			this._testProperty = o["testProperty"];
		}
	};
}