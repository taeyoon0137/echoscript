# Changesets

릴리스에 포함할 변경은 `yarn changeset`으로 Changeset 파일을 추가합니다. 요약은 버전 PR의 본문이 되므로 영어로 씁니다.

Changeset이 `develop`에 병합되면 Version workflow가 세 워크스페이스의 버전을 함께 올리는 `Chore: Version packages` PR을 열거나 갱신합니다. 이 PR을 병합한 뒤 Release workflow를 직접 실행하면 `main`이 `develop`까지 이동하고 태그와 GitHub Release가 생성됩니다. npm publish는 수행하지 않습니다.
