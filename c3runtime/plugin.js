"use strict";
{
    const C3 = globalThis.C3;

    /*───────────────────────────────────────────────────────────────*
     *  Chromatic Engine – Runtime plugin definition (SDK 2.0)       *
     *───────────────────────────────────────────────────────────────*/

    C3.Plugins.Chromatic_ChromaticEngine = class ChromaticEnginePlugin
        extends globalThis.ISDKPluginBase
    {
        constructor () {
            super();
        }

        /*-----------------------------------------------------------*
         |  Static metadata – read by the Construct 3 runtime        |
         |  NOTE: edit the “type” field only if your object really   |
         |        should be “object” or “world”. Leave as‑is if you  |
         |        are not sure – world objects appear in the layout. |
         *-----------------------------------------------------------*/
        static get Info () {
            return {
                id            : "Chromatic_ChromaticEngine",   // must match folder name
                name          : "Chromatic Engine",
                category      : "audio",
                version       : "1.0.0",
                author        : "Jason Berman",
                type          : "world",                       // or "object" if preferred
                domSideScripts: [ "domSide.js" ]               // 👈 loads the DOM helper
            };
        }
    };
}
