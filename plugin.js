"use strict";
{
	const PLUGIN_ID = "ChromaticV20_ChromaticEngine";
	const PLUGIN_CATEGORY = "general";

	const SDK = globalThis.SDK;

	const PLUGIN_CLASS = SDK.Plugins.ChromaticV20_ChromaticEngine = class ChromaticEnginePlugin extends SDK.IPluginBase
	{
		constructor()
		{
			super(PLUGIN_ID);
			
			SDK.Lang.PushContext("plugins." + PLUGIN_ID.toLowerCase());
			
			this._info.SetName(globalThis.lang(".name"));
			this._info.SetDescription(globalThis.lang(".description"));
			this._info.SetCategory(PLUGIN_CATEGORY);
			this._info.SetAuthor("Jason Berman, GolemGPT, Maestro Claude, and Benji the Lead Developer [gemini pro 2.5]");
			this._info.SetHelpUrl(globalThis.lang(".help-url"));
			this._info.SetIsSingleGlobal(true);
			this._info.SetRuntimeModuleMainScript("c3runtime/main.js");
			
			SDK.Lang.PushContext(".properties");
			
			this._info.SetProperties([
				new SDK.PluginProperty("integer", "test-property", 0)
			]);
			
			SDK.Lang.PopContext();		// .properties
			
			SDK.Lang.PopContext();
		}
	};

	PLUGIN_CLASS.Register(PLUGIN_ID, PLUGIN_CLASS);
}