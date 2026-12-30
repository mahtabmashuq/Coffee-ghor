# pv.sh set scale spp names : previews, then strips
cd "$(dirname "$0")"; P=../../../art/studio/venv/bin/python; s=$1; nice -n 3 $P stage.py $s $2 $3 "${@:4}" 2>&1 | grep -iE "error|line|TIME"
if [ $s != cup ]; then PRE=p- $P finish.py look $(for k in "${@:4}"; do echo $s-$k; done); fi; echo PVDONE
