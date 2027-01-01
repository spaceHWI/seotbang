#!/bin/sh
# 개발판과 본 사이트 사이에서 파일을 옮긴다. 저장소 맨 위에서 실행.
#   sh dev/sync.sh pull   본 사이트(index.html·style.css·app.js) → dev/ 로 복사 (개발 시작할 때)
#   sh dev/sync.sh push   dev/ 의 style.css·app.js → 본 사이트로 반영 (개발판에서 확인 끝났을 때)
#                         push 뒤 index.html의 ?v= 번호 세 곳(style.css, app.js 미리 받기 줄, app.js)을 올리는 건 따로 한다.
set -e
cd "$(dirname "$0")/.."
case "$1" in
  pull)
    cp style.css dev/style.css
    sed 's#"assets/#"../assets/#g' app.js > dev/app.js
    # index.html: 검색 제외, 상대 경로 그림은 ../assets, dev.js·dev.css 추가, config.js 대신 dev.js
    sed -e '/<link rel="preload"/d' \
        -e 's#<meta name="referrer"#<meta name="robots" content="noindex, nofollow">\n<meta name="referrer"#' \
        -e 's#href="assets/#href="../assets/#g' -e 's#src="assets/#src="../assets/#g' \
        -e 's#"event496\.#"../event496.#g' \
        -e 's#"\(avatar\|level\)\.#"../\1.#g' \
        -e 's#<script src="config.js"></script>#<script src="dev.js?v=2"></script>#' \
        -e 's#\(<script src="app.js?v=[0-9]*"></script>\)#\1\n<script src="notes.js?v=2"></script>#' \
        -e 's#\(<link rel="stylesheet" href="style.css?v=[0-9]*">\)#\1\n<link rel="stylesheet" href="dev.css?v=3">#' \
        -e 's#<title>\(.*\)</title>#<title>[개발판] \1</title>#' \
        index.html > dev/index.html
    echo "dev/ 를 본 사이트와 같게 맞췄습니다."
    ;;
  push)
    cp dev/style.css style.css
    sed 's#"\.\./assets/#"assets/#g' dev/app.js > app.js
    # 아래 글줄의 "운영진" 링크를 개발판처럼 열쇠로 (index.html은 통째로 옮기지 않아 여기서 바꾼다)
    sed 's|<a href="#/admin">운영진</a>|<a href="#/admin" aria-label="운영진" title="운영진">🔑</a>|' index.html > index.html.tmp && mv index.html.tmp index.html
    echo "dev/ 의 style.css·app.js 를 본 사이트로 옮겼습니다. index.html ?v= 번호를 올리세요."
    ;;
  *) echo "사용법: sh dev/sync.sh pull | push"; exit 1 ;;
esac
