#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
project="$PWD"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
export ANDROID_HOME="$sdk"
export TMPDIR="$HOME/.cache/assignee-garcon-reader-tmp"
mkdir -p "$TMPDIR"
export JAVA_TOOL_OPTIONS="${JAVA_TOOL_OPTIONS:-} -Djava.io.tmpdir=$TMPDIR"
signer="$(find "$sdk/build-tools" -mindepth 2 -maxdepth 2 -name apksigner -executable -print | sort -V | tail -1)"
test -x "$signer"
npx --no-install expo prebuild --platform android --no-install
(cd android && ./gradlew --no-daemon --max-workers=2 -PreactNativeArchitectures=arm64-v8a :app:assembleRelease)
apk="$project/android/app/build/outputs/apk/release/app-release.apk"
test -f "$apk"
state="${XDG_STATE_HOME:-$HOME/.local/state}/assignee-garcon-reader/android-signing"
mkdir -p "$state"
chmod 700 "$state"
if [[ ! -f "$state/reader.jks" ]]; then
    (umask 077; openssl rand -hex 24 > "$state/password")
    keytool -genkeypair -keystore "$state/reader.jks" -storepass:file "$state/password" -keypass:file "$state/password" -alias assignee-garcon-reader -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Assignee Garcon Reader Local"
    chmod 600 "$state/reader.jks" "$state/password"
fi
mkdir -p dist
"$signer" sign --ks "$state/reader.jks" --ks-key-alias assignee-garcon-reader --ks-pass "file:$state/password" --v4-signing-enabled false --out dist/assignee-garcon-reader-arm64.apk "$apk"
"$signer" verify dist/assignee-garcon-reader-arm64.apk
printf 'APK prêt : %s\n' "$project/dist/assignee-garcon-reader-arm64.apk"
