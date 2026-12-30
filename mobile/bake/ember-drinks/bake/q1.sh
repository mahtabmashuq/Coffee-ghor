PY=/tmp/claude-0/s/747713813676/scratchpad/art/ember/venv/bin/python3; cd /tmp/claude-0/s/747713813676/scratchpad/bake/ember-drinks/bake
D="moka italian americano cappuccino latte flatwhite mocha doodh icedlatte icedmocha dalgona fbutterscotch fdarkchoc fcookies"
Q=.45 SPP=20 $PY sets.py recipe:italian recipe:latte recipe:icedlatte recipe:fbutterscotch recipe:moka
RAWN=1 Q=1 SPP=64 $PY sets.py $(for k in $D; do echo cup:$k; done)
FQ=.75 SPP=48 $PY sets.py home:cappuccino recipe:cappuccino $(for k in $D; do echo home:$k; done)
echo QDONE
