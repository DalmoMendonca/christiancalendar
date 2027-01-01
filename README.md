# The Journey of the Magi

[Christmas tracker](https://christmas.dalmo.ai/tracker) · [Netlify origin](https://dalmo-christiancalendar.netlify.app/tracker/)

Netlify builds main. Run npm install and node build.mjs, then serve public as the web root. The build checks the calendar, bundles Three.js, compresses two elevation grids and extracts regional waterways. No third-party requests are needed at runtime.

## Exploring

Tap a rider to inspect his offering. Drag the offering to turn it, then tap anywhere on the scene to return. Drag the landscape to orbit, pinch or scroll to change distance, and zoom out past the landscape to see the route. Tap the map to return. The three gifts are also selectable in front of the manger. Keys 1 through 3 select offerings, M toggles the map, Escape returns and Home restores today.

Select a day to see its midpoint. The clock keeps moving. Select the same day again to return to today. Christmas Day begins at local midnight on December 25. The star at the end of the calendar selects Epiphany, January 6. The sky uses a winter day cycle with dawn and dusk around 6 and 18 on the device clock. The Nativity is set at night.

## Interpretation and sources

Matthew 2 identifies Jerusalem and Bethlehem. The origin, travel dates, caravan, gifts assigned to specific travelers and stable setting are artistic choices. The route starts at Damascus. It descends on the east side of the Jordan Valley to a single crossing near Jericho. The schematic river comes from Natural Earth at 1:10m scale. It cannot establish an ancient channel, an exact ford or a walkable trail.

The 263.2 km route sums great-circle segments between waypoints. Each stage takes the elapsed time between local midnights. The motion includes rest time averaged over the day. Elevation comes from [Mapzen Terrarium tiles](https://registry.opendata.aws/terrain-tiles/) including SRTM, with [attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). A procedural foreground blends into those hills. The relief map uses the same elevation grid and [Natural Earth](https://www.naturalearthdata.com/) lakes and rivers. IM Fell English is distributed under its accompanying font license.