"use strict";
{
    const C3 = globalThis.C3;
    C3.Plugins.ChromaticV20_ChromaticEngine.Acts = {
        ImportantMessage() {
            console.log("Important Message Action! Test property = " + this._getTestProperty());
        },

        async LoadChart(chartUrl) {
            // Get the full URL to the file within the project
            const projectFileUrl = await this._runtime.assets.getProjectFileUrl(chartUrl);

            try {
                // Fetch the file from the URL
                const response = await fetch(projectFileUrl);

                // Check if the fetch was successful
                if (!response.ok) {
                    console.error(`Failed to fetch chart: ${response.statusText}`);
                    return;
                }

                // Parse the response as JSON
                const chartData = await response.json();

                // *** THE PROOF ***
                // Log the song name from the parsed data
                console.log(`Successfully loaded chart! Song Name: ${chartData.metadata.songName}`);
                console.log(chartData); // Log the full object to inspect it

            } catch (error) {
                console.error(`Error loading or parsing chart: ${error}`);
            }
        }
    };
}