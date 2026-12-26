# sheet.sh "<fractions>" [shots]  -> /tmp/sheet_a.jpg, sheet_b.jpg
A=$(python3 -c "
import sys;l=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 and sys.argv[1] else list(range(int(__import__("os").environ.get("NS","30"))));h=(len(l)+1)//2;print(','.join(map(str,l[:h])),','.join(map(str,l[h:])))" "$2"); set -- "$1" $A
(S=$2 P=pa timeout 280 node render.cjs sheet $1 > /tmp/pa.log 2>&1 &
S=$3 P=pb timeout 280 node render.cjs sheet $1 > /tmp/pb.log 2>&1 & wait)
for q in a b; do n=$(ls p$q/*.jpg|wc -l); c=$((n<5?n:5)); r=$(((n+c-1)/c)); ffmpeg -v error -y -framerate 1 -i p$q/%03d.jpg -vf "scale=400:-1,tile=${c}x${r}" -frames:v 1 -q:v 3 /tmp/sheet_$q.jpg; done; grep -hv -E '^[0-9.]+ [0-9]+$' /tmp/pa.log /tmp/pb.log | cut -c1-400 | sort | uniq -c | head -20
