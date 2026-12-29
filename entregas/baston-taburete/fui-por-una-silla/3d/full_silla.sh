B="&z=.36&up=.085&w=.65&s=.6&u0=.085&w0=.52&f=215"
for x in "$@"; do IFS=: read k a n <<<"$x"; X=$B W=540 HH=960 timeout 900 node silla.js $k $a $n 1 sil/f/$k > sil/f/$k.$a.log 2>&1; done; echo ok >> sil/f/fin
