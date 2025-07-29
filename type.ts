
const SDK = globalThis.SDK;

const PLUGIN_CLASS = SDK.Plugins.ChromaticLands_Engine;

PLUGIN_CLASS.Type = class MyCustomPluginType extends SDK.ITypeBase
{
	constructor(sdkPlugin: SDK.IPluginBase, iObjectType: SDK.IObjectType)
	{
		super(sdkPlugin, iObjectType);
	}
};

export {}