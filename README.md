# Wise Men Tracker

[Public tracker](https://christmas.dalmo.ai/tracker) · [Netlify origin](https://dalmo-christiancalendar.netlify.app/tracker/)

Netlify builds main with Node 22. Run npm install and node build.mjs, then serve public as the web root. The build runs checks.mjs, bundles Three.js, retrieves elevation tiles and delta-encodes two elevation grids. No third-party requests are needed at runtime. The working route uses the browser's local calendar, even if the visitor changes time zones.

### Model

Matthew 2 records Jerusalem and Bethlehem. All earlier stops are an artistic reconstruction. Coordinates are latitude and longitude in degrees. Horizontal distances are sums of haversine segments with a 6,371 km Earth radius. The 268.1 km polyline omits small-scale winding. In particular, the simplified Jericho stage is about 25 km versus about 29 km in [GIS research](https://doi.org/10.31743/ba.18331). The viewer advances at each stage's length divided by the elapsed time between local midnights. The separate 4 km/h and 2.8 km/h estimates are walking assumptions, not live speeds. Three travelers are an artistic choice.

### Rendering

Mapzen Terrarium elevations via AWS Open Data, including SRTM. [Data sources and attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The map exaggerates vertical relief. The caravan scene aligns an artistic trail with the local bearing and blends surrounding DEM elevations into a procedural foreground. The camera follows the riders, so the ground moves with respect to them. All costumes, buildings, props and animals use code-generated geometry.