cd "$(dirname "$0")"; P=../../../art/studio/venv/bin/python; bash pause.sh STOP
for k in icedmocha icedlatte italian americano latte flatwhite mocha doodh dalgona fbutterscotch fdarkchoc fcookies; do nice -n 2 $P stage_c.py cup 2.4 30 $k 2>&1 | grep -iE "error|line |TIME"; done
bash pause.sh CONT; echo CDONE
