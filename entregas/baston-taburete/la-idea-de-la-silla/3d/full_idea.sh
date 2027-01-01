# uso: full_idea.sh escena:inicio:fin
IFS=: read k a n <<<"$1"; X="&z=.36&up=.085&w=.65&s=.6&u0=.085&w0=.52&f=215" G=${2:-0} W=540 HH=960 timeout 1700 node idea.js $k $a $n 1 ide/f/$k > ide/f/$k.$a.log 2>&1
