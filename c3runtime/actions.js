"use strict";
{
    const C3 = globalThis.C3;
    C3.Plugins.ChromaticV20_ChromaticEngine.Acts = {
        ImportantMessage() {
            console.log("Important Message Action! Test property = " + this._getTestProperty());
        },

        async LoadChart(chartUrl, tag) {
            const projectFileUrl = await this._runtime.assets.getProjectFileUrl(chartUrl);

            try {
                const response = await fetch(projectFileUrl);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const chartData = await response.json();
                this._chart = chartData;

                console.log(`Successfully loaded chart! Tag: ${tag}, Song Name: ${this._chart.metadata.songName}`);
                
                // CORRECTED: Call _trigger directly on the instance ('this')
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnChartLoaded, tag);

            } catch (error) {
                console.error(`Error loading or parsing chart '${chartUrl}': ${error}`);
                
                // CORRECTED: Call _trigger directly on the instance ('this')
                this._trigger(C3.Plugins.ChromaticV20_ChromaticEngine.Cnds.OnChartFailed, tag);
            }
        }
    };
}