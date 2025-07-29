"use strict";
{
    const C3 = globalThis.C3;

    C3.Plugins.ChromaticV20_ChromaticEngine.Instance = class ChromaticEngineInstance extends globalThis.ISDKInstanceBase {
        constructor() {
            super();

            this._runtime = this.runtime;
            this._version = "20.0.0.0"; // Manually set from addon.json

            // This new property will hold our parsed chart data
            this._chart = null; 

            const properties = this._getInitProperties();
            if (properties) {
                // Currently no properties to initialize from the editor
            }
        }
        
        _release() {
            super._release();
        }

        _getTestProperty() {
            // This is a placeholder from the template, we can leave it for now.
            return 0;
        }

        _saveToJson() {
            return {
                // Nothing to save yet
            };
        }

        _loadFromJson(o) {
            // Nothing to load yet
        }
    };
}