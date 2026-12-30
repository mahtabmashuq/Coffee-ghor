# q.sh LOG "args" "args" ... : one render at a time
cd "$(dirname "$0")"; L=$1; shift; for a in "$@"; do bash r.sh $a >> wip/$L.log; done; echo DONE >> wip/$L.log
