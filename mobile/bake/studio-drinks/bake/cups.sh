cd "$(dirname "$0")"; P=../../../art/studio/venv/bin/python
$P - "$@" <<'E'
import sys; sys.path.insert(0,'.'); import finish
for k in sys.argv[1:]: finish.cup(k,finish.ROOT+'/out/')
E
