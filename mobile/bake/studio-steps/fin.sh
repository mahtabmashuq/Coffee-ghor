cd "$(dirname "$0")"; P=/tmp/claude-0/s/747713813676/scratchpad/art/studio/venv/bin/python; $P finish.py "$@"; $P - "$@" <<'Q'
import sys
from PIL import Image
I=[Image.open(f'/home/user/Coffee-ghor/mobile/assets/art/studio/scene-{k}.webp').convert('RGB') for k in sys.argv[1:]]
s=Image.new('RGB',(sum(i.width+10 for i in I),max(i.height for i in I))); x=0
for i in I: s.paste(i,(x,0)); x+=i.width+10
s.save('wip/f.png')
Q
