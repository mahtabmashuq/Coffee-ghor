#!/bin/sh
cd /tmp/claude-0/s/747713813676/scratchpad/bake/ember-steps/bake; P=/tmp/claude-0/s/747713813676/scratchpad/art/ember/venv/bin/python3
while pgrep -f "scenes.py water,water-cold" >/dev/null; do sleep 2; done
for k in basket heat water; do $P scenes.py $k 780 18; done
$P brewseq.py 780 14 ''
for k in cool measure crank grind milk whip whip-end cremina-end chill chill-end blend blend-end glass creamtop spoons water-cold kettle; do $P scenes.py $k 780 18; done
echo QDONE
