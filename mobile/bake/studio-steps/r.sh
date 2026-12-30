cd "$(dirname "$0")"; /tmp/claude-0/s/747713813676/scratchpad/art/studio/venv/bin/python steps.py "$@" 2>&1 | grep -v CUEW | grep -iE "error|line |TIME"; exit 0
