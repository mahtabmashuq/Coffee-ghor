# pops lines of jobs.txt from the top, one render at a time
cd /tmp/claude-0/s/747713813676/scratchpad/bake/ember-drinks/bake; export PY=/tmp/claude-0/s/747713813676/scratchpad/art/ember/venv/bin/python3
while true; do
  l=$(flock jobs.lock sh -c 'head -1 jobs.txt; sed -i 1d jobs.txt'); if [ -z "$l" ]; then sleep 3; continue; fi
  [ "$l" = stop ] && break
  echo "JOB $l"; eval "$l" 2>&1 | grep --line-buffered "RENDER\|Error\|error\|line" | grep --line-buffered -v "CUEW\|raise"; echo "END $l"
done
