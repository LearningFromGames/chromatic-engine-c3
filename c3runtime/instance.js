"use strict";
{
    const C3 = globalThis.C3;

    C3.Plugins.ChromaticV20_ChromaticEngine.Instance = class ChromaticEngineInstance extends globalThis.ISDKInstanceBase {
        constructor() {
            super();

            this._runtime = this.runtime;
            this._version = "20.0.0.0"; 

            this._chart = null;
            
            // Audio monitoring properties
            this._audioThreshold = -40;
            this._audioLevel = -60;
            this._wasAboveThreshold = false;
            
            // **NEW**: Properties to manage the initial delay
            this._initializationTimer = 0.5; // 0.5-second delay
            this._isReadyForAudioCheck = false;

            const properties = this._getInitProperties();
            if (properties) {
                // No properties from the editor in this version
            }
            
            this._setTicking(true);
        }

        _release() {
            super._release();
        }

        _tick() {
            const dt = this.runtime.dt;

            // **MODIFIED**: Check if the initialization timer has finished
            if (!this._isReadyForAudioCheck) {
                this._initializationTimer -= dt;
                if (this._initializationTimer <= 0) {
                    this._isReadyForAudioCheck = true;
                    console.log("[ChromaticEngine] Audio monitoring is now active.");
                }
                return; // Skip the audio check during the grace period
            }
            
            // The rest of the tick function remains the same
            const isAbove = this._audioLevel > this._audioThreshold;
            if (isAbove && !this._wasAboveThreshold) {
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnAudioThresholdCrossed);
            }
            this._wasAboveThreshold = isAbove;
        }

        _getTestProperty() {
            return 0;
        }

        _saveToJson() {
            return {};
        }

        _loadFromJson(o) {
        }
    };
}