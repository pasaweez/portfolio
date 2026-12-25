#!/bin/zsh
# Browser tests on dist/. They use the ego-browser CLI. Set EGO_PROFILE to the browser profile id.
# The speed test runs alone, so the others do not slow it down.
D=${0:A:h}; mkdir -p $D/out/shots; r() { sed "s|MODE|$2|g;s|DIST|$D/dist|g;s|SHOTS|$D/out/shots|g;s|PROFILE|${EGO_PROFILE:-Default}|g" $D/tests/$1.js | ego-browser nodejs 2>&1 | grep -v '^$'; }
r speed x
r city dark & r city light & r touch x & r menu x & wait
r edges dark & r edges light & r phone dark & r phone light & wait
