# Echoscript 작업 지침

## 기본 응답 원칙

- 항상 한국어 존댓말로 응답합니다.
- 결론을 먼저 말하고, 확인하지 못한 내용은 명확히 분리합니다.
- 사용자가 커밋을 명시적으로 요청하지 않으면 커밋하지 않습니다.
- 이미 수정된 파일은 사용자 또는 이전 작업의 변경으로 보고 임의로 되돌리지 않습니다.
- 요청과 직접 관련 없는 리팩터링, 포맷 변경, 의존성 변경은 하지 않습니다.
- 실행하지 않은 명령어, 테스트, 배포를 성공한 것처럼 보고하지 않습니다.

## 브랜치와 PR

[공통 브랜치와 릴리스 방식](https://github.com/taeyoon0137/configs/blob/v0.1.2/docs/WORKFLOW.md)을 따릅니다.

- `develop`이 기본 브랜치입니다. `<type>/<주제>` 브랜치를 `develop`에서 만들고 PR을 squash로 병합합니다. type은 `feat`, `fix`, `refactor`, `test`, `docs`, `chore` 중 하나이고 주제는 영문 소문자와 숫자를 하이픈으로 잇습니다.
- `main`은 마지막으로 릴리스한 커밋입니다. Release workflow만 옮기며 `main`으로 PR을 열지 않습니다. README의 플러그인 설치 URL과 schema URL은 릴리스된 파일을 가리켜야 하므로 `main`을 유지합니다.
- PR 제목과 본문은 squash 커밋 메시지가 되므로 영어로 씁니다. `Co-Authored-By`, `Signed-off-by`, 도구의 생성 표기를 넣지 않습니다.
- PR은 `check`와 `policy / policy` 검사를 통과해야 병합할 수 있습니다. workflow가 연 PR에서는 GitHub가 검사 실행을 보류하므로 `report.yml`이 같은 검사를 실행하고 같은 이름의 커밋 상태로 기록합니다. `check.yml`이나 `policy.yml`의 job 이름을 바꾸면 `report.yml`과 ruleset도 함께 바꿉니다.

## 저장소 역할

이 저장소는 Yarn 플러그인인 Echoscript를 관리하는 TypeScript 모노레포입니다. Echoscript는 npm script 실행 시 시작과 종료 메시지를 출력해 스크립트 진행 상태와 실패 위치를 파악하기 쉽게 만듭니다.

- `packages/types`: `.echoscriptrc` 설정 타입과 JSON Schema를 제공합니다.
- `packages/core`: Echoscript의 핵심 로직을 제공합니다.
- `packages/plugin`: Yarn 플러그인 엔트리와 배포용 번들을 제공합니다.
- `resources`: README 생성에 필요한 원본 문서와 이미지 자산을 둡니다.
- `scripts`: 버전 동기화, README 생성, 의존성 갱신 스크립트를 둡니다.

## 작업 시작 체크

작업을 시작할 때 다음을 먼저 확인합니다.

- `git status --short`
- 변경 대상 파일의 기존 문체와 구조
- 루트 `package.json`, 관련 워크스페이스 `package.json`, `yarn.lock`, `.yarnrc.yml`, `mise.toml`, `mise.lock`
- `CLAUDE.md`가 `AGENTS.md`를 가리키는 심볼릭 링크인지
- README, schema, dist, plugin bundle처럼 생성 파일을 건드리는 작업인지

## 개발 환경

- 개발 도구 체인은 mise 2026.12.14를 사용하며, 루트 `mise.toml`에 Node.js 26.15.1과 `aqua:yarnpkg/berry` 기반 Yarn 4.19.0을 고정합니다. `packageManager`는 Yarn 생태계 메타데이터로 유지하며 `mise.toml`의 Yarn 버전과 같아야 합니다.
- Node.js 호환 범위는 `package.json`의 `engines.node` 기준으로 `^22.17.0 || >=24.0.0`이지만, 저장소 명령과 CI는 `mise.toml`의 정확한 버전을 사용합니다.
- Corepack과 Volta를 사용하지 않으며, 저장소에 Yarn 바이너리를 vendoring하거나 `.yarnrc.yml`의 `yarnPath`를 사용하지 않습니다.
- Yarn PnP를 사용합니다. `node_modules`를 전제로 한 변경을 추가하지 않습니다.
- 의존성을 변경하면 `package.json`, 워크스페이스 manifest, `yarn.lock`, `.pnp.cjs`, `.pnp.loader.mjs`, `.yarn/cache` 변경을 함께 확인합니다.
- `npmMinimalAgeGate` 또는 `npmPreapprovedPackages`처럼 Yarn 보안 설정을 바꿀 때는 이유와 대상 패키지를 명확히 남깁니다.

- 릴리스는 Changesets를 사용하며 Lerna CLI 의존성은 사용하지 않습니다. 기존 버전 동기화 호환을 위해 `lerna.json`은 유지합니다.
- `@yarnpkg/core`만 요구하는 `tar@^7`은 7.x 전체에 영향을 주는 node-tar 취약점(GHSA, `<8.0.0`) 대응으로 루트 `resolutions`에서 `tar@^8.1.12`로 override합니다. 상위 패키지가 `tar@^8`을 지원하면 override를 제거하고 `yarn ready` 및 `yarn npm audit --all --recursive --no-deprecations`를 다시 검증합니다.
- `remark-validate-links`가 요구하는 `unified-engine@^11`은 취약한 `glob`과 `minimatch`를 설치하므로(GHSA-3g3m-2fjr-6pw4, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4) 루트 `resolutions`에서 `unified-engine@^12.0.1`로 override합니다. `remark-validate-links`는 이 패키지를 타입으로만 참조합니다. `remark-validate-links`가 `unified-engine@^12`를 지원하면 override를 제거하고 위와 같이 다시 검증합니다.

### mise 도구 체인 관리

- `mise.lock`을 커밋하고 로컬과 CI에서 `mise install --locked`로 도구 다운로드 URL과 제공되는 체크섬을 검증합니다.
- Node.js, Yarn 또는 mise 버전을 바꿀 때는 공식 릴리스와 보안 공지를 확인합니다. Node.js, Yarn 또는 backend를 바꾸면 `--platform` 없이 `mise lock`을 실행해 lockfile에 기록된 모든 플랫폼의 버전을 갱신하고 `mise lock --check`로 확인합니다. `--platform`을 사용하면 지정한 플랫폼만 갱신되고 나머지 플랫폼은 lockfile에 이전 버전이 남습니다.
- GitHub Actions의 `jdx/mise-action`은 전체 커밋 SHA로 고정하며, `mise.toml`, `mise.lock`, `packageManager`의 Yarn 버전 일치를 검증합니다.

### 임시 도구 호환성 제약

- 2026-12-23 기준 TypeScript 7.1.2는 Yarn PnP에서 패키지를 찾지 못해 빌드가 `TS2688`, `TS2307`, `TS6053`으로 실패하므로 TypeScript는 6.0.3 계열을 유지합니다. `scripts/update-dependencies.cjs`도 같은 이유로 TypeScript를 7 미만으로 제한합니다. TypeScript가 Yarn PnP를 지원하면 이 제한을 제거하고 `yarn install --immutable`, `yarn ready`, `yarn npm audit --all --recursive`를 다시 검증합니다.
- Biome 2.6.11은 Yarn PnP에서 `extends`의 패키지 경로를 찾지 못합니다. 루트 `postinstall`이 `@taeyoon0137/configs/biome`을 Git에서 제외된 `.yarn/biome-base.json`으로 복사하고 `biome.json`이 이 파일을 상속합니다. 파일이 없으면 `yarn postinstall`로 다시 만듭니다.
- `remark-cli`는 Yarn PnP에서 `remark`를 찾지 못하므로 `scripts/readme_format.mjs`가 remark API로 README를 정리합니다.
- Changesets의 `format`은 `false`로 둡니다. Changesets가 실행하는 `yarn exec @biomejs/biome`은 명령을 찾지 못하고, Biome은 Markdown을 정리하지 않습니다.

### 린트와 포맷

- 공유 설정 `@taeyoon0137/configs`를 사용합니다. 코드와 JSON은 Biome, README는 Remark가 맡고, 루트 `tsconfig.json`은 `@taeyoon0137/configs/tsconfig`를 상속합니다.
- `yarn ready`는 `yarn lint`를 먼저 실행하며 경고가 있어도 실패합니다. 생성 파일은 `biome.json`의 `files.includes`에서 제외합니다.
- `package.json`과 `lerna.json`은 `jq`와 `JSON.stringify`가 쓰는 형식을 유지하도록 `biome.json`의 `overrides`에서 항상 펼칩니다.

## Source of Truth

- README의 원본은 `resources/README.preset.md`입니다. `README.md`만 직접 수정해서 끝내지 않습니다.
- README 이미지 원본은 `resources/assets` 아래 파일입니다.
- 평상시 루트 버전의 원본은 `lerna.json`의 `version`입니다. 릴리스 시에는 Changesets의 fixed 그룹이 세 워크스페이스의 다음 버전을 결정하고, `yarn release:version`이 그 버전을 `lerna.json`, 루트 `package.json`, README에 동기화합니다.
- `.echoscriptrc` JSON Schema는 `packages/types/src`의 Zod 타입과 `packages/types/scripts/schema.ts`에서 생성됩니다.
- `packages/*/dist`는 TypeScript 빌드 결과물입니다.
- `packages/plugin/plugin/bundle.js`는 esbuild 번들 결과물입니다.

## 문서 작업 기준

- 문서는 한국어 또는 기존 문서가 쓰는 언어를 따릅니다. README 본문은 현재 영어를 사용합니다.
- README 내용을 바꿀 때는 `resources/README.preset.md`를 먼저 수정한 뒤 `yarn readme`를 실행합니다.
- 패키지 목록, 버전 배지, 이미지 경로는 README 생성 스크립트가 치환하므로 생성 결과와 원본의 관계를 깨지 않습니다.
- 긴 생성 결과를 수동으로 복제하지 말고 원본과 생성 명령을 우선합니다.

## 코드 작업 기준

- TypeScript 소스는 각 패키지의 `src` 아래에서 수정합니다.
- 타입 정의 변경이 `.echoscriptrc` 설정에 영향을 주면 `packages/types/schema/echoscriptrc.schema.json`도 재생성합니다.
- Yarn 플러그인 런타임 동작을 바꾸면 `packages/plugin/src`를 수정하고 `yarn bundle` 또는 `yarn ready`로 `packages/plugin/plugin/bundle.js`를 갱신합니다.
- 공개 패키지 경계에 영향을 주는 변경은 각 패키지의 `main`, `types`, `publishConfig`, `.npmignore` 영향을 확인합니다.
- secret, token, credential을 저장소에 기록하지 않습니다. `.yarnrc.yml`의 npm token 설정은 환경 변수 참조 형태를 유지합니다.

## 명령어

- 도구 체인 설치: `mise install --locked`
- 설치 검증: `yarn install --immutable`
- Changeset 추가: `yarn changeset`
- Changeset 버전 반영: `yarn release:version`
- 린트와 포맷 검사: `yarn lint`
- 린트와 포맷 자동 수정: `yarn format`
- 전체 빌드: `yarn build`
- 배포 준비 검사, 빌드와 번들: `yarn ready`
- 타입 패키지 빌드와 schema 생성: `yarn build:types`
- 코어 빌드: `yarn build:core`
- 플러그인 타입 빌드: `yarn build:plugin`
- 플러그인 번들 생성: `yarn bundle`
- 플러그인 번들 동작 검증: `yarn workspace @echoscript/yarn-plugin test:bundle`
- README 재생성: `yarn readme`
- 버전 동기화와 README 재생성: `yarn version`
- VS Code SDK 갱신: `yarn vscode`

## GitHub Release

- 릴리스할 변경에는 `.changeset` 아래 Changeset 파일을 추가합니다. 요약은 버전 PR의 본문이 되므로 영어로 씁니다.
- Changeset이 `develop`에 병합되면 `version.yml`이 `yarn release:version`을 실행하고 `changeset-release/develop`에서 `Chore: Version packages` PR을 열거나 갱신합니다. 이 브랜치는 매번 덮어쓰므로 직접 커밋하지 않습니다.
- 릴리스할 때 이 PR을 병합하고 `gh workflow run release.yml --ref develop`을 실행합니다. `release.yml`은 검사를 다시 통과한 커밋까지 `main`을 fast-forward하고 lightweight `vX.Y.Z` 태그와 GitHub Release를 생성합니다. 중간에 실패하면 같은 실행을 다시 실행합니다.
- Changeset이 남아 있거나 현재 버전이 이미 다른 커밋에서 릴리스됐으면 `release.yml`은 `main`을 옮기지 않고 실패합니다.
- `version.yml`에서는 `YARN_ENABLE_GLOBAL_CACHE`를 켜지 않습니다. 켜면 `.pnp.cjs`의 패키지 경로가 실행 환경의 전역 캐시로 바뀌고 버전 PR에 포함됩니다.
- 세 워크스페이스는 Changesets fixed 그룹으로 같은 버전을 유지합니다.
- 이 파이프라인은 npm publish를 수행하지 않습니다.

## 월간 의존성 갱신

### 실행이 실패했을 때

- `gh run view <run-id> --log-failed`로 실패 원인을 확인합니다. 문제를 해결한 뒤 `gh run rerun <run-id> --failed`로 실패한 작업만 다시 실행합니다.
- Codex 작업에서 API 키가 없다는 오류가 나면 저장소 secret에 `OPENAI_API_KEY`를 추가합니다.
- 브랜치는 올라갔지만 PR을 열지 못했다면 Settings > Actions > General > Workflow permissions에서 "Allow GitHub Actions to create and approve pull requests"가 켜져 있는지 확인합니다.
- Codex 작업 전의 로그와 패치는 `update` 아티팩트에서, 작업 후의 패치는 `pull-request` 아티팩트에서 확인합니다. 첫 작업이 보안 권고 등으로 업로드 전에 중단되면 아티팩트가 없습니다.

### PR을 검토할 때

- 병합 전에 소스 변경을 직접 검토합니다. 자동 검증을 통과해도 악의적인 변경이 포함될 수 있습니다. Codex가 소스를 수정하고 Changeset과 PR 본문을 작성하는 기준은 `.github/codex/update-dependencies.md`에 있습니다.
- 병합은 저장소 소유자가 결정합니다. Changeset이 포함된 PR을 병합하면 버전 PR이 갱신됩니다.
- `chore/update-dependencies`에 직접 커밋하지 않습니다. 워크플로가 새 변경을 올릴 때 이 브랜치를 덮어씁니다.
- PR 제목이나 본문을 고쳐 `policy / policy`를 다시 검사하려면 실행 화면에서 `Report checks / read` 작업을 다시 실행합니다. 실패한 작업만 다시 실행하면 이전 제목과 본문을 검사합니다.

### 갱신 범위

- `scripts/update-dependencies.cjs`는 직접 의존성의 버전을 고르고 나머지 lockfile도 갱신합니다. 다른 직접 의존성의 `peerDependencies`가 허용하지 않거나 공개된 지 3일이 지나지 않은 버전은 제외합니다. 최신 버전으로 올리지 못한 패키지와 이유는 PR 본문의 `## Held back`에서 확인합니다.
- 3일 제한은 이 워크플로에서만 `YARN_NPM_MINIMAL_AGE_GATE`로 설정합니다. 그 밖에서는 Yarn 기본값인 1일이 적용됩니다. `.yarnrc.yml`의 `npmPreapprovedPackages`에 등록된 `@taeyoon0137/configs`와 이미 lockfile에 있는 버전은 3일 제한에서 제외합니다.
- Node.js, Yarn, mise, GitHub Actions 버전과 루트 `resolutions`, `.yarn/sdks`는 직접 갱신합니다. mise와 액션 버전은 `.github/workflows`의 모든 파일에서 함께 변경합니다. 월간 갱신 워크플로는 `.github`나 mise 설정 파일을 변경하는 패치를 거부합니다.
- 모든 워크플로의 `jdx/mise-action`은 `cache: false`를 유지합니다. 갱신된 패키지의 코드가 GitHub Actions 캐시를 변경할 수 있습니다.

### 실행 일정과 수동 실행

- `.github/workflows/update-dependencies.yml`은 매월 1일 09:17(KST)에 실행됩니다. 바로 실행하려면 `gh workflow run update-dependencies.yml`을 사용합니다.
- 변경 사항이 검증을 통과하면 `chore/update-dependencies`에서 `develop`으로 PR을 열거나 기존 PR을 갱신합니다. 변경 사항이 없으면 PR을 건드리지 않고 성공으로 끝납니다.
- 60일 동안 저장소에 활동이 없으면 GitHub가 예약 실행을 끕니다. `gh workflow enable update-dependencies.yml`로 다시 켭니다.

## 검증 기준

변경 후 가능한 범위에서 아래를 실행합니다.

- mise 도구 체인 설정 변경: `mise install --locked`
- 의존성, Yarn 설정, lockfile 변경: `yarn install --immutable`
- 코드, JSON 설정 변경: `yarn lint`
- TypeScript 소스, schema, 패키지 manifest 변경: `yarn build`
- Yarn 플러그인 번들 동작 또는 배포 산출물 변경: `yarn ready`
- README 원본이나 README 생성 스크립트 변경: `yarn readme`
- 문서나 설정만 변경: `git diff --check`
- `CLAUDE.md` 링크 변경: `test -L CLAUDE.md && test "$(readlink CLAUDE.md)" = "AGENTS.md"`

검증할 수 없는 항목은 최종 보고에서 이유를 함께 적습니다.

## 커밋 원칙

커밋은 사용자가 요청한 경우에만 합니다. 현재 저장소는 아래와 같은 짧은 prefix 스타일을 사용합니다.

- 기능 추가: `Feat: ...`
- 문서 변경: `Docs: ...`
- 리팩터링: `Refactor: ...`
- 버그 수정: `Fix: ...`
- 설정, 빌드, 의존성, 기타 작업: `Chore: ...`
- 테스트 추가 또는 수정: `Test: ...`
- 릴리스 버전 변경: `Chore: Version packages`

`prefix: ...` 형식의 커밋 메시지는 prefix 뒤 본문의 첫 글자를 대문자로 씁니다.

커밋을 요청받더라도 unrelated change는 함께 stage하지 않습니다. 같은 파일에 사용자 변경과 작업 변경이 섞여 있으면 diff를 확인하고 필요한 부분만 선별합니다.

## 보안과 운영 주의

- npm 토큰, 개인 접근 토큰, 환경 변수 값은 파일에 쓰지 않습니다.
- 공개 README, schema URL, 플러그인 import URL을 바꿀 때는 공개 저장소 경로와 배포 사용자를 고려합니다.
- 배포나 publish는 사용자가 명시적으로 요청한 경우에만 수행합니다. Release workflow는 `main`을 옮기고 태그와 GitHub Release만 생성하며 npm publish를 수행하지 않습니다.
