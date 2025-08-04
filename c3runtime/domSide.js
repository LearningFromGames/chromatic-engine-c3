"use strict";
{
    // This is the OLD SDK v1 style approach that might still work
    const rtInterface = globalThis.RuntimeInterface;
    if (rtInterface && rtInterface._GetLocalRuntime) {
        const runtime = rtInterface._GetLocalRuntime();
        const ctx = runtime.GetAudioContext();
        
        (async () => {
            try {
                await ctx.audioWorklet.addModule("c3runtime/audio-level-processor.js");

                const meter = new AudioWorkletNode(ctx, "audio-level-processor", {
                    numberOfInputs: 1,
                    numberOfOutputs: 0,
                    processorOptions: { postInterval: 50, delta: 0.002 }
                });

                // Simple connection to audio context destination
                const gain = ctx.createGain();
                gain.connect(ctx.destination);
                gain.connect(meter);

                // Use the runtime to create message port
                const portToWorker = runtime.CreateDOMMessagePort("ChromaticLevel");
                meter.port.onmessage = e => portToWorker.postMessage(e.data);

                portToWorker.onmessage = e => {
                    if (e.data?.cmd === "calibrate")
                        meter.port.postMessage({ cmd: "calibrate" });
                };
                
                console.log("[ChromaticEngine] DOM side initialized (compatibility mode)");
                
            } catch (err) {
                console.error("[ChromaticEngine] DOM initialization error:", err);
            }
        })();
    } else {
        console.error("[ChromaticEngine] RuntimeInterface not available");
    }
}