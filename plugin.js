const SDK = globalThis.SDK;

////////////////////////////////////////////
// The plugin ID is how Construct identifies different kinds of plugins.
// *** NEVER CHANGE THE PLUGIN ID! ***
const PLUGIN_ID = "ChromaticLands_Engine"; // Correct ID
////////////////////////////////////////////

const PLUGIN_CATEGORY = "media";

// Important: The class name must match the ID
const PLUGIN_CLASS = SDK.Plugins.ChromaticLands_Engine = class ChromaticEnginePlugin extends SDK.IPluginBase
{
	constructor()
	{
		super(PLUGIN_ID);
		
		SDK.Lang.PushContext("plugins." + PLUGIN_ID.toLowerCase());
		
		// Set our custom info
		this._info.SetName("Chromatic Engine");
		this._info.SetDescription("A comprehensive rhythm game engine for timing, input, and scoring.");
		this._info.SetCategory(PLUGIN_CATEGORY);
		this._info.SetAuthor("Jason Berman, Gemini, ChatGPT, Claude");
		this._info.SetHelpUrl("https://www.learningfromgames.com/chromaticenginedocs/");
		this._info.SetIsSingleGlobal(true);
		this._info.SetRuntimeModuleMainScript("c3runtime/main.js");
		
		SDK.Lang.PushContext(".properties");
		
		this._info.SetProperties([
			// We can leave this as default for now
			new SDK.PluginProperty("integer", "test-property", 0)
		]);
		
		SDK.Lang.PopContext();		// .properties
		
		SDK.Lang.PopContext();
	}
};

PLUGIN_CLASS.Register(PLUGIN_ID, PLUGIN_CLASS);