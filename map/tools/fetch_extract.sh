#!/bin/sh
# Fetch the real OpenStreetMap extract used by the Madrid map mockup and rebuild
# the data file. Run from the map/ folder:
#
#   sh tools/fetch_extract.sh
#
# The bbox is the Sol–Austrias block: Puerta del Sol, Plaza Mayor, Plaza de
# Oriente, Palacio Real, Ópera and the western edge of Barrio de las Letras.
set -e
cd "$(dirname "$0")"
curl -L --fail --max-time 180 \
  -H 'User-Agent: espanol-simple-map-mockup/1.0 (https://espanolsimple.online)' \
  'https://api.openstreetmap.org/api/0.6/map?bbox=-3.7145,40.4120,-3.6990,40.4205' \
  -o sol.osm
python3 build_map.py sol.osm ../data/map-data.js
echo "Done. Open map/index.html from a local server."
