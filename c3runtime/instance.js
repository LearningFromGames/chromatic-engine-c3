"use strict";
{
    const C3 = globalThis.C3;

    C3.Plugins.ChromaticV20_ChromaticEngine.Instance = class ChromaticEngineInstance extends globalThis.ISDKInstanceBase {
        constructor() {
            super();

            this._runtime = this.runtime;
            this._version = "20.0.0.0"; 

            this._chart = null;
            
            this._audioThreshold = -40;
            this._audioLevel = -60;
            this._wasAboveThreshold = false;
            
            this._initializationTimer = 0.5;
            this._isReadyForAudioCheck = false;

            this._lastTriggerTime = 0;

            const properties = this._getInitProperties();
            if (properties) {
                // No properties from the editor
            }
            
            this._setTicking(true);
        }

        _release() {
            super._release();
        }

        _tick() {
            // **CORRECTED**: Access 'dt' as a direct property of the runtime object.
            const dt = this._runtime.dt;

            if (!this._isReadyForAudioCheck) {
                this._initializationTimer -= dt;
                if (this._initializationTimer <= 0) {
                    this._isReadyForAudioCheck = true;
                    console.log("[ChromaticEngine] Audio monitoring is now active.");
                }
                return;
            }
            
            const isAbove = this._audioLevel > this._audioThreshold;
            if (isAbove && !this._wasAboveThreshold) {
                this._lastTriggerTime = performance.now();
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