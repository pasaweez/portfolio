#!/bin/zsh
# Draws the city and writes the site to dist/. FAST=1 draws only the plain city by day and night.
# Needs: node, uv, and a headless Chrome (npx playwright install chromium-headless-shell). Set CHROME to use another one.
setopt extendedglob; D=${0:A:h}; O=$D/out; rm -rf "${D:?}/out" "${D:?}/dist"; mkdir -p $O $D/dist
C=${CHROME:-$(ls -t ~/Library/Caches/ms-playwright/**/chrome-headless-shell(.N) ~/.cache/ms-playwright/**/chrome-headless-shell(.N) 2>/dev/null | head -1)}
[[ -x $C ]] || { print "No headless Chrome found. See the first lines of build.sh"; exit 1 }
cat $D/src/{lib,helpers,xmas,hero,homes,park,town,train,life,ring,lanes,walks,ground,end,vis,fest-ny,fest-cny,fest-sk,fest-hw,fest,lights,room,base,page}.js > $O/build.mjs
node $O/build.mjs "$@" || exit 1
[[ -n $FAST ]] || XM=1 node $O/build.mjs "$@" || exit 1
shot() { [[ -z $2 ]] || shot_ $1-lights || return 1
  shot_ $1 && uv run --no-project --with pillow,numpy python -I $D/pictures.py $O "$1" $2 }
shot_() { local T=$(mktemp -d); print "<body style='margin:0'><img src='file://$O/city$1.svg' style='display:block;width:6000px'>" > $T/a.html
  $C --hide-scrollbars --allow-file-access-from-files --user-data-dir=$T/u --window-size=6000,5300 --force-device-scale-factor=${2:-2} --timeout=30000 --screenshot=$O/city$1${3--2}.png "file://$T/a.html" 2>$T/log || { tail -5 $T/log; return 1 } }
clear_() { local T=$(mktemp -d); print "<body style='margin:0'><img src='file://$O/$1.svg' style='display:block;width:6000px'>" > $T/a.html
  $C --hide-scrollbars --allow-file-access-from-files --user-data-dir=$T/u --window-size=6000,5300 --force-device-scale-factor=$2 --default-background-color=00000000 --timeout=30000 --screenshot=$O/$1.png "file://$T/a.html" 2>$T/log || { tail -5 $T/log; return 1 }
  uv run --no-project --with pillow,numpy python -I $D/pictures.py $O $3 $1 }
P=(); done_() { for p in $P; do wait $p || { print "A picture failed. The site was not written."; exit 1 }; done; P=() }
shot "" night & P+=($!); [[ -n $FAST ]] || { shot -xmas night & P+=($!) }; done_
# the map of the ground and the walls, for the light of the sun
map_() { shot_ $1-map 1 "" && uv run --no-project --with pillow,numpy python -I $D/pictures.py $O map "$1" }
map_ "" & P+=($!); [[ -n $FAST ]] || { map_ -xmas & P+=($!) }; done_
# the outline of each building, for the mouse
rims_() { shot_ $1-rims 1 "" && uv run --no-project --with pillow,numpy,opencv-python-headless python -I $D/pictures.py $O rims "$1" }
rims_ "" & P+=($!); [[ -n $FAST ]] || { rims_ -xmas & P+=($!) }; done_
# what lies over the city: the shapes that hide vehicles, and the festivals. A few at a time
for f in $O/mask-*.svg(:t:r); do clear_ $f 1 sheet & P+=($!); [[ $#P -lt 5 ]] || done_; done; done_
for f in $O/fest-${FAST:+plain-}*.svg(:t:r); do clear_ $f 2 over & P+=($!); [[ $#P -lt 4 ]] || done_; done; done_
# the page shows a tiny blurred city until the real picture arrives
node -e 'const fs=require("fs"),o=process.argv[1],b={};for(const f of fs.readdirSync(o+"/blur"))b[f.slice(4,-5)]="data:image/webp;base64,"+fs.readFileSync(o+"/blur/"+f,"base64");const p=o+"/index.html",s=fs.readFileSync(p,"utf8"),t=s.replace("\"blur\":{}",()=>"\"blur\":"+JSON.stringify(b)).replace("\"parts\":{}",()=>"\"parts\":"+JSON.stringify(Object.fromEntries(fs.readdirSync(o+"/parts").map((f)=>[f.slice(0,-5),JSON.parse(fs.readFileSync(o+"/parts/"+f))]))));if(!t.includes("base64")||t.includes("\"parts\":{}"))throw new Error("no place for the blurred city or the parts");fs.writeFileSync(p,t)' $O || exit 1
# the README and the facts of each project, for a visitor who gets no answer from GitHub. Set GH_TOKEN when you build often
node -e 'const fs=require("fs"),o=process.argv[1],c={},t=process.env.GH_TOKEN,ask=async(p,h)=>{const r=await fetch("https://api.github.com/"+p,{headers:{accept:h?"application/vnd.github.html":"application/vnd.github+json",...(t&&{authorization:"Bearer "+t})}});if(!r.ok)throw new Error(`GitHub said ${r.status} for ${p}`);return h?r.text():r.json()};Promise.all(fs.readFileSync(o+"/projects.txt","utf8").split("\n").map(async(id)=>{const p="repos/pasaweez/"+id,[r,l,m]=await Promise.all([ask(p),ask(p+"/releases?per_page=1"),ask(p+"/readme",1)]);c[p]={homepage:r.homepage,default_branch:r.default_branch};c[p+"/releases?per_page=1"]=l.map((x)=>({tag_name:x.tag_name}));c[p+"/readme"]=m}).concat((async()=>{const p="repos/pasaweez/portfolio/contents/activity.json?ref=activity";c[p]={content:(await ask(p)).content}})())).then(()=>fs.writeFileSync(o+"/gh.json",JSON.stringify(c)),(e)=>{console.error(e.message);process.exit(1)})' $O || exit 1
# the big source drawings stay in out/. The site gets only what the page loads
rsync -a --exclude='city*.svg' --exclude='mask*.svg' --exclude='fest*.svg' --include='tiles*/' --include='mid*/' --include='tiles*/*.webp' --include='mid*/*.webp' --include='*.webp' --include='*.svg' --include='index.html' --include='gh.json' --exclude='*' $O/ $D/dist/ || exit 1
cp $D/assets/share.jpg $D/dist/
[[ -z $FAST ]] || print 'Only the plain city by day and night. Open dist/index.html?theme=plain&time=day, and do not publish this one'
print "dist/ has $(find $D/dist -type f | wc -l | tr -d ' ') files, $(du -sh $D/dist | cut -f1)"
