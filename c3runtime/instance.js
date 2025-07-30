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
            
            // Audio monitoring - simplified for SDK v2
            this._audioThreshold = -40;
            this._audioLevel = -60;
            this._wasAboveThreshold = false;
            
            const properties = this._getInitProperties();
            if (properties) {
                // Currently no properties to initialize from the editor
            }
            
            // Enable ticking
            this._setTicking(true);
        }

        _release() {
            super._release();
        }

        _tick() {
            // Audio monitoring - simplified version
            // The event sheet will update _audioLevel via SetAudioLevel action
            
            // Check threshold crossing
            const isAbove = this._audioLevel > this._audioThreshold;
            if (isAbove && !this._wasAboveThreshold) {
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnAudioThresholdCrossed);
            }
            this._wasAboveThreshold = isAbove;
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