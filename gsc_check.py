"""구글에 우리 페이지가 등록(색인)됐는지 서치콘솔 공식 기능(URL 검사)으로 확인한다. 읽기만 한다.

- Actions 탭의 '구글 노출 체크' 에서 바로 실행하거나, 매주 월요일 아침에 자동으로 돈다.
- 저장소가 공개라서 검색어, 클릭 수, 평균 순위는 여기 적지 않는다. 그 숫자는 서치콘솔 '실적' 에서 본다.
"""
import json
import os

SITE = "https://obl-marketing.kr/"
PAGES = ["", "marketing/", "marketing/beauty/", "marketing/beauty/postpaid/", "place-rank/", "gonggu/", "blog/"]


def main():
    raw = os.environ.get("GSC_SERVICE_ACCOUNT", "").strip()
    if not raw:
        print("구글: 비밀값이 없어 건너뜀")
        return
    from google.auth.transport.requests import AuthorizedSession
    from google.oauth2 import service_account
    s = AuthorizedSession(service_account.Credentials.from_service_account_info(json.loads(raw), scopes=["https://www.googleapis.com/auth/webmasters.readonly"]))
    for p in PAGES:
        r = s.post("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", json={"inspectionUrl": SITE + p, "siteUrl": SITE, "languageCode": "ko"}, timeout=60)
        if r.status_code != 200:
            print(f"체크 /{p}: 확인 실패 {r.status_code} {r.json().get('error', {}).get('status', '')}")
            continue
        x = r.json().get("inspectionResult", {}).get("indexStatusResult", {})
        print(f"체크 /{p}: {'등록됨' if x.get('verdict') == 'PASS' else '아직'} | {x.get('coverageState', '')} | 마지막 방문 {x.get('lastCrawlTime', '없음')[:10]}")


if __name__ == "__main__":
    main()
