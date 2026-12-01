Venice as turf (design exploration, not used by the game yet).
  node zones.mjs ../../../data/venice.json ../../../data/pavilions.json   # turf.json + blob.bin
  node turfrun.mjs "$(python3 jobs.py city run biennale)"                # out/turf-*.png
