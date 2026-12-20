#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Укажите путь к Android SDK}"
: "${JAVA_HOME:?Укажите путь к JDK 17}"
: "${BOOK_KEYSTORE:?Укажите путь к файлу ключа подписи PKCS12}"
: "${BOOK_PASSWORD:?Укажите пароль хранилища}"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/build-tools/35.0.0:$PATH"
export JAVA_TOOL_OPTIONS="-XX:ActiveProcessorCount=4 -Xmx1g"
sdk="$ANDROID_HOME/platforms/android-35/android.jar"
mkdir -p build
tmp=$(mktemp -d "$PWD/build/apk.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp"/{classes,assets}
cp build/Linux-RU.html "$tmp/assets/book.html"
aapt2 compile --dir android/res -o "$tmp/res.zip"
aapt2 link -I "$sdk" --manifest android/AndroidManifest.xml -A "$tmp/assets" -o "$tmp/book.apk" "$tmp/res.zip"
javac -J-XX:ActiveProcessorCount=4 -encoding UTF-8 -source 8 -target 8 -bootclasspath "$sdk:$ANDROID_HOME/build-tools/35.0.0/core-lambda-stubs.jar" -d "$tmp/classes" android/src/BookActivity.java
d8 --thread-count 4 --lib "$sdk" --min-api 26 --output "$tmp" "$tmp"/classes/ru/linuxbook/offline/*.class
(cd "$tmp"; zip -q book.apk classes.dex)
zipalign -f 4 "$tmp/book.apk" "$tmp/aligned.apk"
apksigner sign --ks "$BOOK_KEYSTORE" --ks-pass env:BOOK_PASSWORD --ks-key-alias book --v4-signing-enabled false --out build/Linux-RU.apk "$tmp/aligned.apk"
apksigner verify --verbose build/Linux-RU.apk
aapt dump permissions build/Linux-RU.apk
