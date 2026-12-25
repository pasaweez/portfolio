#!/bin/zsh
# Browser tests on dist/. They use the ego-browser CLI. Set EGO_PROFILE to the browser profile id.
# The speed test runs alone, so the others do not slow it down.
D=${0:A:h}; PORT=${PORT:-8123}; mkdir -p $D/out/shots
python3 -m http.server $PORT --bind 127.0.0.1 --directory $D/dist >/dev/null 2>&1 & SERVER=$!; trap 'kill $SERVER' EXIT; sleep 1
curl -sf http://127.0.0.1:$PORT/share.jpg -o /dev/null || { print "No server on port $PORT, or no build in dist/"; exit 1 }
r() { sed "s|createTaskSpace(\"|&$$ |;s|MODE|$2|g;s|DIST|http://127.0.0.1:$PORT|g;s|SHOTS|$D/out/shots|g;s|PROFILE|${EGO_PROFILE:-Default}|g" $D/tests/$1.js | ego-browser nodejs 2>&1 | grep -v '^$'; }
L=$D/out/test.log; : > $L
r speed x >> $L
P=() # wait for the tests only, not for the server
for t in "city dark" "city light" "touch x" "menu x" "project x"; do r ${=t} >> $L & P+=($!); done; wait $P; P=()
for t in "edges dark" "edges light" "phone dark" "phone light"; do r ${=t} >> $L & P+=($!); done; wait $P
cat $L; n=$(grep -cE '^(all|edges) ok$' $L)
[[ $n == 10 ]] && ! grep -q FAIL $L && print "PASS: 10 of 10" || { print "FAILED: $n of 10 passed"; exit 1 }
