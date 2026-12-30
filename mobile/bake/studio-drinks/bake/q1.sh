cd "$(dirname "$0")"; P=../../../art/studio/venv/bin/python
for k in cappuccino moka italian americano latte mocha doodh dalgona fbutterscotch fdarkchoc; do nice -n 2 $P stage_a.py home 1.75 44 $k 2>&1 | grep -iE "error|line |TIME"; done; echo QDONE
