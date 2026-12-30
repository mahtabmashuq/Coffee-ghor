cd "$(dirname "$0")"; o=$1; h=$2; shift 2; f=(); for k in "$@"; do f+=(wip/$k.png); done; /tmp/claude-0/s/747713813676/scratchpad/art/studio/venv/bin/python strip.py wip/$o.png $h "${f[@]}"
