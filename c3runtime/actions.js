"use strict";
{
    const C3 = globalThis.C3;
    C3.Plugins.ChromaticV20_ChromaticEngine.Acts = {
        ChromaticTest()
        {
            console.log("This is the 'Log to console' action. Test property = " + this._getTestProperty());
        }
    };
}