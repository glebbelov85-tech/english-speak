#!/bin/bash
# Сборка подписанного APK для RuStore (Linux: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23)
# Нужны переменные: ES_KEYSTORE (путь к .p12) и ES_KS_PASS (пароль). Ключ в репозиторий не кладём!
set -e
cd "$(dirname "$0")"
: "${ES_KEYSTORE:?укажите ES_KEYSTORE}"; : "${ES_KS_PASS:?укажите ES_KS_PASS}"
AJ=/usr/lib/android-sdk/platforms/android-23/android.jar
B=../build/android; rm -rf $B; mkdir -p $B/gen $B/classes $B/assets $B/res
python3 ../prepare_web.py android
cp -r ../build/web-android $B/assets/web; cp -r res/* $B/res/
python3 - "$B/res" <<'PY'
import sys,os
from PIL import Image
src=Image.open('../../src/icon-512.png').convert('RGB')
for d,s in {'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}.items():
    p=f'{sys.argv[1]}/mipmap-{d}';os.makedirs(p,exist_ok=True);src.resize((s,s),Image.LANCZOS).save(p+'/ic_launcher.png')
PY
aapt package -f -M AndroidManifest.xml -S $B/res -I $AJ -J $B/gen -A $B/assets -F $B/unsigned.apk
javac -nowarn -source 8 -target 8 -bootclasspath $AJ -d $B/classes $(find $B/gen -name R.java) src/ru/naumov/englishspeak/*.java 2>&1 | grep -v "warning\|^Note\|Picked up" || true
dalvik-exchange --dex --output=$B/classes.dex $B/classes
(cd $B && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 $B/unsigned.apk $B/aligned.apk
VER=$(grep -o 'versionName="[^"]*"' AndroidManifest.xml | cut -d'"' -f2)
OUT=../build/english-speak-$VER-release.apk
apksigner sign --ks "$ES_KEYSTORE" --ks-type PKCS12 --ks-pass env:ES_KS_PASS --out $OUT $B/aligned.apk
apksigner verify --print-certs $OUT | head -3
ls -la $OUT
