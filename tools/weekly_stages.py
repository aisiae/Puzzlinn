"""Puzzlinn 매주 새 스테이지 추가 (매주 금요일 루틴이 돌리는 스크립트).

하는 일
  1. 스도쿠 · 헥사 · 버섯 숲: 생성기로 새 스테이지를 게임마다 10개씩 파일 끝에 이어 붙여요.
     (번호마다 시드가 정해져 있어 같은 결과가 나오고, 기존 스테이지는 한 글자도 바꾸지 않아요)
  2. 화살표 빼기: stages.js 의 STAGE_DEFS 끝에 새 그림 10개가 먼저 추가돼 있어야 해요 (그림은 사람이나 Claude가 그려요).
     이 스크립트는 그 판들을 미리 만들어 PRECOMPUTED 에 넣어요.
  3. 네 게임 모두 검사 (해답 하나뿐 / 풀 수 있음 / 번호가 이어짐) 하고 games.js 의 스테이지 수를 맞춰요.
  저장된 진행(클리어 기록)은 스테이지 id로 저장되기 때문에, 뒤에 붙이기만 하면 그대로 유지돼요.

실행
  python tools/weekly_stages.py                 → 위 1~3 전부 (화살표는 새 그림이 들어 있다고 가정)
  python tools/weekly_stages.py --skip-arrow    → 화살표는 건너뛰기
  python tools/weekly_stages.py --check         → 추가 없이 검사와 games.js 숫자 맞추기만
  python tools/weekly_stages.py --count 10      → 게임마다 추가할 수 (기본 10)
"""
import os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PY = sys.executable


def run(cmd):
    print('$', ' '.join(cmd), flush=True)
    return subprocess.run(cmd, cwd=ROOT).returncode == 0


def count(path, pattern):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return len(re.findall(pattern, f.read(), re.M))


def stage_counts():
    return {
        'arrow-escape': count('stages.js', r"^\s+id: \d+, name: '"),
        'sudoku': count('sudoku-stages.js', r"^\s+\{ id: \d+, diff: "),
        'honeycomb': count('honeycomb-stages.js', r'^\s+\{"id":\d+,'),
        'mushroom': count('mushroom-stages.js', r'^\s+\{"id":\d+,'),
    }


def sync_games_js(counts):
    path = os.path.join(ROOT, 'games.js')
    src = open(path, encoding='utf-8').read()
    for gid, n in counts.items():
        m = re.search(r"id: '%s',.*?stages: (\d+)," % re.escape(gid), src, re.S)
        if not m:
            raise SystemExit('games.js 에서 %s 의 stages 를 못 찾았어요' % gid)
        src = src[:m.start(1)] + str(n) + src[m.end(1):]
    open(path, 'w', encoding='utf-8').write(src)
    print('games.js stages:', ', '.join('%s=%d' % kv for kv in counts.items()))


def main():
    args = sys.argv[1:]
    n = int(args[args.index('--count') + 1]) if '--count' in args else 10
    check_only = '--check' in args
    skip_arrow = '--skip-arrow' in args
    before = stage_counts()
    ok = True
    if not check_only:
        ok &= run([PY, os.path.join(HERE, 'gen_sudoku.py'), '--append', str(n)])
        ok &= run([PY, os.path.join(HERE, 'gen_honeycomb.py'), '--append', str(n)])
        ok &= run([PY, os.path.join(HERE, 'gen_mushroom.py'), '--append', str(n)])
        if not skip_arrow:
            ok &= run(['node', os.path.join(HERE, 'arrow_stages.js'), '--precompute'])
    ok &= run([PY, os.path.join(HERE, 'gen_sudoku.py'), '--check'])
    ok &= run([PY, os.path.join(HERE, 'gen_honeycomb.py'), '--check'])
    ok &= run([PY, os.path.join(HERE, 'gen_mushroom.py'), '--check'])
    ok &= run(['node', os.path.join(HERE, 'arrow_stages.js'), '--check'])
    after = stage_counts()
    sync_games_js(after)
    for gid in after:
        print('%-13s %3d → %3d (+%d)' % (gid, before[gid], after[gid], after[gid] - before[gid]))
    if not ok:
        raise SystemExit('검사에 실패한 게임이 있어요. 위 로그를 확인해 주세요.')
    print('모두 통과')


if __name__ == '__main__':
    main()
