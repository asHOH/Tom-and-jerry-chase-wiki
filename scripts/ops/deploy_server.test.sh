#!/bin/bash
# Runs through Jest in an isolated temporary directory. Real Git/worktrees/files;
# only the external runtime, build, and endpoint responses are simulated.
set -euo pipefail
DEPLOY_SCRIPT="$(pwd)/scripts/ops/deploy_server.sh"
TEST_ROOT="$(cd "${TEST_ROOT:?Jest must supply a temporary directory}" && pwd -P)"
export TEST_ROOT
cd "$TEST_ROOT"

git init -q -b develop upstream
cd upstream
git config user.email deploy-test@example.invalid
git config user.name deploy-test
git config commit.gpgsign false
git config core.hooksPath /dev/null
mkdir -p scripts/ops public
printf 'old-source\n' > source.txt
printf '24\n' > .nvmrc
printf '{}\n' > package.json
printf '{}\n' > package-lock.json
printf '#!/bin/bash\n' > scripts/ops/start_server.sh
printf 'old-public\n' > public/image.txt
printf '.next/\nnode_modules/\n.env.production\n.tmp/\npublic/sw.js\n' > .gitignore
git add .
git commit -qm old
export OLD_HASH="$(git rev-parse HEAD)"
cd "$TEST_ROOT"
git clone -q --single-branch --branch develop upstream Tom-and-jerry-chase-wiki
export CONTROL="$TEST_ROOT/Tom-and-jerry-chase-wiki"
cd upstream
git switch -qc main
printf 'new-source\n' > source.txt
printf 'new-public\n' > public/image.txt
git add .
git commit -qm candidate
export NEW_HASH="$(git rev-parse HEAD)"

export OLD_RELEASE="$CONTROL.releases/${OLD_HASH:0:8}-initial"
git -C "$CONTROL" worktree add -q --detach "$OLD_RELEASE" "$OLD_HASH"
mkdir -p "$OLD_RELEASE/.next/server" "$OLD_RELEASE/.next/static" "$OLD_RELEASE/.next/cache" "$OLD_RELEASE/node_modules"
printf 'old-build\n' > "$OLD_RELEASE/.next/BUILD_ID"
printf 'old-cache\n' > "$OLD_RELEASE/.next/cache/value"
printf 'old-dependency\n' > "$OLD_RELEASE/node_modules/value"
printf 'old-worker\n' > "$OLD_RELEASE/public/sw.js"
printf 'TEST_ENV=production\n' > "$CONTROL/.env.production"
cp "$CONTROL/.env.production" "$OLD_RELEASE/.env.production"
printf '{"commitSha":"%.8s","gameDataArtifact":{}}\n' "$OLD_HASH" > "$OLD_RELEASE/.next/version.json"
printf '%s' "$OLD_RELEASE" > "$TEST_ROOT/active"

cat > "$TEST_ROOT/mocks.sh" <<'MOCKS'
ensure_nvm() { :; }
ensure_pinned_npm() { :; }
ensure_pm2_cli() { :; }
detect_node_memory_limit() { NODE_MEMORY_LIMIT=768; }
report_memory_status() { :; }
df() {
  local available=5242880
  if [ "$1" = -Pi ]; then
    available=100000
    [ "$TEST_MODE" != low-inodes ] || available=99999
  else
    [ "$TEST_MODE" != low-disk ] || available=5242879
  fi
  printf 'Filesystem Total Used Available Capacity Mounted\nmock 9999999 0 %s 0%% /\n' "$available"
}
cleanup_child_processes() { :; }
sleep() { :; }
curl() {
  [[ "${@: -1}" == "https://api.github.com/repos/asHOH/Tom-and-jerry-chase-wiki/actions/workflows/ci.yml/runs?branch=main&event=push&head_sha=$CURRENT_HASH&per_page=1" ]] || return 22
  local sha="$CURRENT_HASH" conclusion=success
  case "$TEST_MODE" in
    ci-offline) return 22 ;;
    ci-missing) echo '{"workflow_runs":[]}'; return ;;
    ci-failed) conclusion=failure ;;
    ci-stale) sha="$OLD_HASH" ;;
  esac
  printf '{"workflow_runs":[{"head_sha":"%s","head_branch":"main","event":"push","path":".github/workflows/ci.yml","status":"completed","conclusion":"%s"}]}' "$sha" "$conclusion"
}
# Git Bash lacks flock and native directory symlinks on some Windows machines.
if [[ "$(uname -s)" == MINGW* ]]; then
  flock() { :; }
  set_release_link() { printf '%s' "$2" > "$DEPLOY_STATE_DIR/$1"; }
  readlink() {
    if [[ "${@: -1}" == */.tmp/deploy/* ]]; then cat "${@: -1}"; else command readlink "$@"; fi
  }
fi
assert_live_files() {
  local live
  live="$(cat "$TEST_ROOT/active")"
  [ "$live" != "$PWD" ]
  [ "$(cat "$live/.next/BUILD_ID")" = "$EXPECTED_LIVE_BUILD" ]
  [ "$(cat "$live/node_modules/value")" = "$EXPECTED_LIVE_DEPENDENCY" ]
  [ "$(git -C "$CONTROL" rev-parse HEAD)" = "$EXPECTED_CONTROL_HASH" ]
}
npm() {
  case "$*" in
    --version) echo 11.20.0 ;;
    ci*)
      assert_live_files || return 90
      echo install >> "$TEST_ROOT/events"
      [ "$TEST_MODE" != install-fail ] || return 1
      mkdir -p node_modules
      echo new-dependency > node_modules/value
      ;;
    'run set-runtime:node')
      assert_live_files || return 90
      ;;
    'run build')
      assert_live_files || return 90
      [ "$GAME_DATA_BASELINE_DIR" = "$(cat "$TEST_ROOT/active")" ] || return 91
      [ "$NEXT_CPU_COUNT" = 1 ] && [ "$SKIP_BUILD_CHECKS" = true ] || return 91
      echo build >> "$TEST_ROOT/events"
      mkdir -p .next/cache
      echo changed-cache > .next/cache/value
      [ "$(cat "$(cat "$TEST_ROOT/active")/.next/cache/value")" = "$EXPECTED_LIVE_CACHE" ] || return 92
      [ "$TEST_MODE" != build-fail ] || return 1
      [ "$TEST_MODE" != build-oom ] || return 137
      mkdir -p .next/server .next/static
      echo new-build > .next/BUILD_ID
      echo new-worker > public/sw.js
      printf '{"commitSha":"%.8s","gameDataArtifact":{}}\n' "$CURRENT_HASH" > .next/version.json
      if [ "$TEST_MODE" = candidate-null ]; then
        printf '{"commitSha":"%.8s","gameDataArtifact":null}\n' "$CURRENT_HASH" > .next/version.json
      fi
      echo build-complete >> "$TEST_ROOT/events"
      ;;
    *) echo "Unexpected npm command: $*" >&2; return 93 ;;
  esac
}
pm2() {
  local live=""
  if [ -f "$TEST_ROOT/active" ]; then live="$(cat "$TEST_ROOT/active")"; fi
  case "$1" in
    --version) echo 7.0.4 ;;
    jlist)
      # PM2 writes daemon-version warnings to stdout unless silent mode is enabled.
      if [ "${2:-}" != --silent ]; then
        printf '\n>>>> In-memory PM2 is out-of-date, do:\n>>>> $ pm2 update\n'
      fi
      if [ -n "$live" ]; then
        printf '[{"name":"tjwiki","pm2_env":{"pm_cwd":"%s"}}]' "$live"
      else echo '[]'; fi
      ;;
    describe) [ -n "$live" ] ;;
    delete)
      grep -q build-complete "$TEST_ROOT/events" || return 94
      echo delete >> "$TEST_ROOT/events"
      rm -f "$TEST_ROOT/active"
      ;;
    start)
      local release="${@: -1}"
      [ "$2" = "$release/scripts/ops/start_server.sh" ] || return 95
      [ "$ENV_FILE" = "$release/.env.production" ] || return 96
      [ "${SKIP_BUILD_CHECKS:-}" != true ] || return 97
      echo "start $release" >> "$TEST_ROOT/events"
      if [ "$TEST_MODE" = start-fail ] && [ "$(git -C "$release" rev-parse HEAD)" = "$NEW_HASH" ]; then
        return 1
      fi
      printf '%s' "$release" > "$TEST_ROOT/active"
      ;;
    save|logs) : ;;
    *) echo "Unexpected PM2 mutation: $*" >&2; return 98 ;;
  esac
}
fetch_endpoint() {
  local live="$(cat "$TEST_ROOT/active")"
  if [[ "$1" == */api/health ]]; then
    if [ "$TEST_MODE" = startup-retry ] && [ "$(git -C "$live" rev-parse HEAD)" = "$NEW_HASH" ]; then
      startup_probes=$((startup_probes + 1))
      if [ "$startup_probes" -eq 1 ]; then
        LAST_HEALTH_CHECK_ERROR="Connection refused"
        echo startup-retry >> "$TEST_ROOT/events"
        return 1
      fi
    fi
    FETCH_ENDPOINT_RESPONSE='{"status":"ok"}'
  elif [ "$TEST_MODE" = activate-fail ] && [ "$(git -C "$live" rev-parse HEAD)" = "$NEW_HASH" ]; then
    FETCH_ENDPOINT_RESPONSE='{"commitSha":"wrong"}'
  else
    FETCH_ENDPOINT_RESPONSE="$(cat "$live/.next/version.json")"
  fi
}
HEALTH_CHECK_MAX_ATTEMPTS=1
if [ "$TEST_MODE" = startup-retry ]; then
  HEALTH_CHECK_MAX_ATTEMPTS=2
  startup_probes=0
fi
MOCKS

# Inject fakes after real functions are defined, then execute the real entry point.
sed '/^trap handle_exit EXIT/i source "$TEST_ROOT/mocks.sh"' "$DEPLOY_SCRIPT" | tr -d '\r' > "$TEST_ROOT/deploy.sh"
export EXPECTED_LIVE_BUILD=old-build EXPECTED_LIVE_DEPENDENCY=old-dependency
export EXPECTED_LIVE_CACHE=old-cache EXPECTED_CONTROL_HASH="$OLD_HASH"
cd "$TEST_ROOT"

run_deploy() {
  local expected="$1"
  export TEST_MODE="$2"
  shift 2
  echo "Deployment scenario: $TEST_MODE $*"
  : > events
  local status=0
  bash deploy.sh "$@" > output 2>&1 || status=$?
  if [ "$status" -ne "$expected" ]; then cat output; echo "Unexpected status for $TEST_MODE: $status"; exit 1; fi
}

# Reject retired layouts and incomplete active releases before preparing a candidate.
printf '%s' "$CONTROL" > active
run_deploy 1 success
grep -q 'uses an unmanaged directory' output
[ ! -s events ]
[ "$(cat active)" = "$CONTROL" ]
printf '%s' "$OLD_RELEASE" > active
printf '{"commitSha":"%.8s"}\n' "$OLD_HASH" > "$OLD_RELEASE/.next/version.json"
run_deploy 1 success
grep -q 'the existing release could not be verified' output
[ ! -s events ]
[ "$(cat active)" = "$OLD_RELEASE" ]
run_deploy 1 success --force-build
grep -q 'the existing release could not be verified' output
[ ! -s events ]
printf '{"commitSha":"%.8s","gameDataArtifact":{}}\n' "$OLD_HASH" > "$OLD_RELEASE/.next/version.json"

for mode in low-disk low-inodes install-fail build-fail; do
  run_deploy 1 "$mode"
  if [[ "$mode" == low-* ]]; then
    grep -q 'requires at least 5 GiB and 100000 free inodes' output
    [ ! -s events ]
  fi
  ! grep -q delete events
  [ "$(cat active)" = "$OLD_RELEASE" ]
  [ "$(cat "$OLD_RELEASE/public/sw.js")" = old-worker ]
  [ "$(git -C "$CONTROL" rev-parse HEAD)" = "$OLD_HASH" ]
  [ "$(git -C "$CONTROL" worktree list --porcelain | grep -c '^worktree ')" -eq 2 ]
done

run_deploy 137 build-oom
grep -q '137 / SIGKILL' output
grep -q 'journalctl -k' output
! grep -q delete events
[ "$(cat active)" = "$OLD_RELEASE" ]
[ "$(git -C "$CONTROL" rev-parse HEAD)" = "$OLD_HASH" ]
[ "$(git -C "$CONTROL" worktree list --porcelain | grep -c '^worktree ')" -eq 2 ]

for mode in start-fail activate-fail; do
  run_deploy 1 "$mode"
  grep -q 'Automatic rollback succeeded' output
  rollback="$(cat active)"
  [ "$rollback" = "$OLD_RELEASE" ]
  [ "$(cat "$rollback/.next/BUILD_ID")" = old-build ]
  [ "$(cat "$rollback/node_modules/value")" = old-dependency ]
  [ "$(cat "$rollback/public/sw.js")" = old-worker ]
  [ "$(git -C "$CONTROL" rev-parse HEAD)" = "$OLD_HASH" ]
done

# Recover metadata lost to runtime revalidation, while preserving strict candidate checks.
printf '{"commitSha":"%.8s","gameDataArtifact":null}\n' "$OLD_HASH" > "$OLD_RELEASE/.next/version.json"
run_deploy 1 success
grep -q 'the existing release could not be verified' output
[ ! -s events ]
run_deploy 1 build-fail --force-build
grep -q build events
! grep -q delete events
[ "$(cat active)" = "$OLD_RELEASE" ]
run_deploy 1 candidate-null --force-build
grep -q 'Automatic rollback succeeded' output
[ "$(cat active)" = "$OLD_RELEASE" ]
[ "$(git -C "$CONTROL" rev-parse HEAD)" = "$OLD_HASH" ]

run_deploy 0 startup-retry --force-build
grep -q 'Recovery: accepting null gameDataArtifact' output
grep -q startup-retry events
grep -q "Verified: commit ${NEW_HASH:0:8} is serving." output
! sed -n '/\[deploy 6\/6\]/,$p' output | grep -Eq 'attempt|Waiting for application|Expecting deployed|HEAD is now'
grep -q 'dependencies=installed' output
grep -q 'cutover_time=' output
first_release="$(cat active)"
[ "$first_release" != "$CONTROL" ]
[ "$(cat "$first_release/public/image.txt")" = new-public ]
[ "$(git -C "$CONTROL" rev-parse HEAD)" = "$NEW_HASH" ]
[ -d "$rollback" ]
export EXPECTED_LIVE_BUILD=new-build EXPECTED_LIVE_DEPENDENCY=new-dependency
export EXPECTED_LIVE_CACHE=changed-cache EXPECTED_CONTROL_HASH="$NEW_HASH"

run_deploy 0 success
grep -q 'build=skipped' output
[ ! -s events ]
[ "$(cat active)" = "$first_release" ]

run_deploy 0 success --force-build
second_release="$(cat active)"
[ "$second_release" != "$first_release" ]
grep -q 'dependencies=skipped' output
[ -d "$first_release" ]
[ ! -d "$rollback" ]

run_deploy 1 build-fail --force-build
! grep -q delete events
[ "$(cat active)" = "$second_release" ]
[ -d "$first_release" ]
[ "$(git -C "$CONTROL" worktree list --porcelain | grep -c '^worktree ')" -eq 3 ]
# Recover interrupted candidates, including a deletion that failed on the prior run.
orphan="$CONTROL.releases/abandoned-candidate"
outside="$TEST_ROOT/operator-worktree"
git -C "$CONTROL" worktree add -q --detach "$orphan" "$NEW_HASH"
git -C "$CONTROL" worktree add -q --detach "$outside" "$OLD_HASH"
mkdir -p "$orphan/.next" "$CONTROL.releases/operator-files"
echo partial-build > "$orphan/.next/partial"
git -C "$CONTROL" worktree lock "$orphan"
run_deploy 0 success
grep -q 'could not remove obsolete release' output
[ -d "$orphan" ]
git -C "$CONTROL" worktree unlock "$orphan"

# Cleanup precedes the disk check, and a rejected build leaves both good releases intact.
run_deploy 1 low-disk --force-build
[ ! -d "$orphan" ]
[ -d "$outside" ]
[ -d "$CONTROL.releases/operator-files" ]
[ -d "$first_release" ]
[ "$(cat active)" = "$second_release" ]
[ ! -s events ]

# Reusing an existing build needs no candidate headroom.
run_deploy 0 low-disk
grep -q 'build=skipped' output
[ ! -s events ]

run_deploy 2 success --auto --force-build
run_deploy 0 ci-offline --auto
grep -q 'Already serving' output
git -C upstream commit -qm update --allow-empty
for mode in ci-missing ci-failed ci-offline ci-stale; do
  status=0
  if [[ "$mode" == ci-offline || "$mode" == ci-stale ]]; then status=1; fi
  run_deploy "$status" "$mode" --auto
  [ ! -s events ]
  [ "$(cat active)" = "$second_release" ]
done
run_deploy 1 build-fail --auto
grep -q build events
run_deploy 0 success --auto
grep -q 'Already attempted' output
[ ! -s events ]
git -C upstream commit -qm fix --allow-empty
run_deploy 0 success --auto
grep -q build-complete events
[ "$(git -C "$(cat active)" rev-parse HEAD)" = "$(git -C upstream rev-parse HEAD)" ]
mkdir -p upstream/supabase/migrations
echo 'select 1;' > upstream/supabase/migrations/example.sql
git -C upstream add supabase
git -C upstream commit -qm migration
git -C upstream commit -qm followup --allow-empty
run_deploy 1 success --auto
grep -q 'database migrations' output
[ ! -s events ]

echo 'Verified isolated release deployments'
