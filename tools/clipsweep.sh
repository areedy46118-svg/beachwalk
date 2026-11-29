#!/bin/sh
# Every area through tools/clipsweep.js, one headless Chrome at a time. sh tools/clipsweep.sh <outdir> [legs] [rooms...]
OUT=${1:-/tmp/bw-clip}; LEGS=${2:-60}; shift 2 2>/dev/null
ROOMS=${*:-"beach pav bunker uc cat dojo keep tav fort c13 thr dun sewer temple whale isle"}
cd "$(dirname "$0")/.." || exit 1
for r in $ROOMS; do
  PB_PORT=4277 PB_WAIT=${PB_WAIT:-700} sh tools/probe.sh "evalFile&f=/tools/clipsweep.js&room=$r&legs=$LEGS" "$OUT/$r" 2>&1 | grep -E '^\[PB\] (in |ROOM|  CLIP|  SINK|FELL|ENTER)|FAILED' | cut -c1-320
done
echo SWEEP DONE
