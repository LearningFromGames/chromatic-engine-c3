"use strict";
{
    const C3 = globalThis.C3;

    C3.Plugins.ChromaticV20_ChromaticEngine.Instance = class ChromaticEngineInstance extends globalThis.ISDKInstanceBase {
        constructor() {
            super();

            this._runtime = this.runtime;
            
            // *** ADD THIS LINE ***
            this._version = "20.0.0.0"; // Manually set the version string here

            this._testProperty = 0;
            const properties = this._getInitProperties();
            if (properties) {
                this._testProperty = properties[0];
            }
        }
        
        _release() {
            super._release();
        }

        _getTestProperty() {
            return this._testProperty;
        }

        _saveToJson() {
            return {
                "testProperty": this._testProperty
            };
        }

        _loadFromJson(o) {
            this._testProperty = o["testProperty"];
        }
    };
}