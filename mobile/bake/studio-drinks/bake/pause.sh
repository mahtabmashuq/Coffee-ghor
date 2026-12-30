# pause.sh STOP|CONT : only my own queue
for p in $(pgrep -f "stage_[ab].py" ); do kill -$1 $p; done
