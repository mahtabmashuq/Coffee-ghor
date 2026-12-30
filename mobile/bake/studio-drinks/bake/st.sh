# st.sh out H names... : strip of wip pngs
cd "$(dirname "$0")/../wip"; o=$1; h=$2; shift 2; f=(); for x in "$@"; do f+=("$x.png"); done; ../../../art/studio/venv/bin/python ../bake/strip.py $o $h "${f[@]}"
