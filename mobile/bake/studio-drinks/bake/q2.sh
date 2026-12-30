cd "$(dirname "$0")"; P=../../../art/studio/venv/bin/python; while pgrep -f "stage_a.py home" >/dev/null; do sleep 2; done
r(){ nice -n 2 $P stage_b.py "$@" 2>&1 | grep -iE "error|line |TIME"; }
r recipe 1.5 36 cappuccino moka; r finish 1.5 36 foam
for k in italian americano latte flatwhite mocha doodh icedlatte icedmocha dalgona fbutterscotch fdarkchoc fcookies; do r home 1.5 34 $k; r recipe 1.5 32 $k; done
r finish 1.5 32 crema iced frappe; echo QDONE
