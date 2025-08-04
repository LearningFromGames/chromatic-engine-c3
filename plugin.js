"use strict";
{
	const PLUGIN_ID = "Chromatic_ChromaticEngine";
	const PLUGIN_CATEGORY = "general";

	const SDK = globalThis.SDK;

	const PLUGIN_CLASS = SDK.Plugins.Chromatic_ChromaticEngine = class ChromaticEnginePlugin extends SDK.IPluginBase {
		constructor() {
			super(PLUGIN_ID);

			SDK.Lang.PushContext("plugins." + PLUGIN_ID.toLowerCase());

			this._info.SetName(globalThis.lang(".name"));
			this._info.SetDescription(globalThis.lang(".description"));
			this._info.SetCategory(PLUGIN_CATEGORY);
			this._info.SetAuthor("Jason Berman, GolemGPT o3Pro, Maestro Claude Opus 4, and Benji the Lead Developer [gemini pro 2.5 deep thinking]");
			this._info.SetHelpUrl(globalThis.lang(".help-url"));
			this._info.SetIsSingleGlobal(true);
			this._info.SetRuntimeModuleMainScript("c3runtime/main.js");

			this._info.SetDOMSideScripts(["c3runtime/domSide.js"]);

			SDK.Lang.PushContext(".properties");

			this._info.SetProperties([
				new SDK.PluginProperty("integer", "flam-window", 50),
				new SDK.PluginProperty("integer", "quiet-time", 2000),
				new SDK.PluginProperty("integer", "noise-sample", 1000),
				new SDK.PluginProperty("integer", "type-cutoff", 1000),
				new SDK.PluginProperty("combo", "capture-mode", { initialValue: "auto", items: ["manual", "worklet", "auto"] }),
				new SDK.PluginProperty("integer", "fft-size", 256),
				new SDK.PluginProperty("integer", "post-interval", 128)
			]);

			SDK.Lang.PopContext();		// .properties

			SDK.Lang.PopContext();
		}
	};

	PLUGIN_CLASS.Register(PLUGIN_ID, PLUGIN_CLASS);
}