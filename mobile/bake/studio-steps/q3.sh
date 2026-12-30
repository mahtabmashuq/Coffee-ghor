cd "$(dirname "$0")"; L=wip/f3.log
while pgrep -f "steps.py brew 1.6 72 1" >/dev/null; do sleep 2; done
export T=3
for a in "cool 1.5 48" "milk 1.5 48" "froth 1.5 48" "froth 1.5 48 end" "water 1.5 56" "heat 1.5 56" "crank 1.5 48" "basket 1.5 48" "kettle 1.5 56"; do bash r.sh $a >> $L; done
for i in $(seq 1 22); do v=$(python3 -c "print('%.4f'%($i/23))"); BORDER=$(cat brew.border) bash r.sh brew 1.6 40 $v >> $L; done
for a in "grind 1.5 48" "measure 1.5 48" "water-cold 1.5 48" "sugar 1.5 48" "cremina 1.5 48" "cremina 1.5 48 end" "spoons 1.5 48" "whip 1.5 48" "whip 1.5 48 end" "glass 1.5 48" "creamtop 1.5 48" "chill 1.5 48" "chill 1.5 48 end" "blend 1.5 48" "blend 1.5 48 end" "again 1.5 48"; do bash r.sh $a >> $L; done
echo DONE >> $L
