#!/usr/bin/env bash
# 정식 주소(/portfolio/)용 사이트 묶기.
# 작업은 계속 preview/v16 에서 하고, 푸시할 때마다 이 스크립트가
# v16 을 사이트 맨 앞(루트)에 복사해 정식 주소에서 바로 열리게 한다.
# preview/ 아래 옛 주소들도 그대로 같이 올라간다.
set -euo pipefail
SRC="${1:-.}"
OUT="${2:-_site}"
LIVE="preview/v16"   # 지금 정식으로 내보낼 판. 다음 판으로 넘어가면 이 줄만 바꾸면 된다

rm -rf "$OUT"; mkdir -p "$OUT"
# 저장소 전체(옛 주소 유지용)
tar -C "$SRC" --exclude=./.git --exclude=./.github --exclude=./.claude --exclude="./$(basename "$OUT")" -cf - . | tar -C "$OUT" -xf -
# 예전 루트 첫 화면(옛 판)은 정식판으로 바뀌므로 덮어쓴다
cp -R "$SRC/$LIVE/." "$OUT/"

# 루트로 옮긴 파일은 한 단계 얕아지니, 위 폴더를 가리키던 상대 경로를 고친다
#  ../v12/...        -> preview/v12/...
#  ../../assets/...  -> assets/...
# (이미지 기준 경로 IMG 에 붙는 ../../v16, ../../../assets 같은 건 IMG가 고쳐지면 저절로 맞으니 건드리지 않음)
LIVE_PARENT="$(dirname "$LIVE")"
find "$SRC/$LIVE" -maxdepth 1 -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' \) -printf '%f\n' | while read -r f; do
  perl -pi -e 's#(?<![\w./])\.\./(v\d+)/#'"$LIVE_PARENT"'/$1/#g; s#(?<![\w./])\.\./\.\./assets/#assets/#g' "$OUT/$f"
done
touch "$OUT/.nojekyll"
echo "built $OUT from $LIVE"
