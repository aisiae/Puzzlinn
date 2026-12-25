"""Transactional weekly stage generation for all five games."""
import os, re, subprocess, sys
import argparse, fcntl, json, shutil, tempfile
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PY = sys.executable


def count(path, pattern):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return len(re.findall(pattern, f.read(), re.M))


def stage_counts():
    return {
        'arrow-escape': count('stages.js', r"^\s+id: \d+, name: '"),
        'sudoku': count('sudoku-stages.js', r"^\s+\{ id: \d+, diff: "),
        'honeycomb': count('honeycomb-stages.js', r'^\s+\{"id":\d+,'),
        'mushroom': count('mushroom-stages.js', r'^\s+\{"id":\d+,'),
        'color-block': count('colorblock-stages.js', r'^\s+\{"id":\d+,'),
    }


# 한 번에 추가하는 판 수 (적지 않은 게임은 10판)
PER_WEEK = {'color-block': 20}


def weekly_amount(game):
    return PER_WEEK.get(game, 10)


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


FILES = ['stages.js', 'sudoku-stages.js', 'honeycomb-stages.js',
         'mushroom-stages.js', 'colorblock-stages.js', 'games.js', 'tools/honeycomb-tuning.json']


def main():
    parser = argparse.ArgumentParser(description='한국 시간 기준 매주 게임별 10판(컬러 블록은 20판) 추가')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    state_path = Path(ROOT) / 'tools/weekly-stages-state.json'
    # Keep the lock outside tracked content. Concurrent local runs wait here.
    with open(Path(ROOT) / '.weekly-stages.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        backup = Path(ROOT) / '.weekly-stages-backup'
        if backup.exists():
            saved = json.loads(state_path.read_text()) if state_path.exists() else {}
            if (backup / 'week').exists() and (backup / 'week').read_text() not in saved:
                for name in FILES:
                    shutil.copy2(backup / name, Path(ROOT) / name)
            shutil.rmtree(backup)
        week = datetime.now(ZoneInfo('Asia/Seoul')).strftime('%G-W%V')
        state = json.loads(state_path.read_text()) if state_path.exists() else {}
        if not args.check and week in state:
            print(week + ': 이미 생성 완료')
            return
        # Generate and validate in isolation. Failed runs leave live files intact.
        with tempfile.TemporaryDirectory(prefix='.weekly-work-', dir=ROOT) as temp:
            work = Path(temp)
            for source in Path(ROOT).glob('*.js'):
                shutil.copy2(source, work / source.name)
            shutil.copytree(Path(ROOT) / 'tools', work / 'tools')
            before = stage_counts()
            commands = []
            if not args.check:
                commands = [[PY, 'tools/gen_' + game + '.py', '--append', '10']
                            for game in ['sudoku', 'honeycomb', 'mushroom']]
                commands.append(['node', 'tools/arrow_stages.js', '--append', '10', '--precompute'])
                commands.append(['node', 'tools/gen_colorblock.js', '--append', str(weekly_amount('color-block'))])
            commands += [[PY, 'tools/gen_' + game + '.py', '--check']
                         for game in ['sudoku', 'honeycomb', 'mushroom']]
            commands.append(['node', 'tools/arrow_stages.js', '--check'])
            commands.append(['node', 'tools/gen_colorblock.js', '--check'])
            for command in commands:
                subprocess.run(command, cwd=work, check=True)
            result = subprocess.check_output(
                [PY, '-c', 'from tools.weekly_stages import stage_counts; import json; print(json.dumps(stage_counts()))'],
                cwd=work, text=True)
            after = json.loads(result)
            if any(after[game] - before[game] != (0 if args.check else weekly_amount(game)) for game in before):
                raise SystemExit('게임별 추가 개수가 일치하지 않습니다')
            if args.check:
                print('모두 통과', after)
                return
            subprocess.run([PY, '-c', 'from tools.weekly_stages import sync_games_js, stage_counts; sync_games_js(stage_counts())'], cwd=work, check=True)
            # Journal backups permit recovery even after process interruption.
            backup = Path(ROOT) / '.weekly-stages-backup'
            backup.mkdir()
            for name in FILES:
                target = backup / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(Path(ROOT) / name, target)
            (backup / 'week').write_text(week)
            for name in FILES:
                shutil.copy2(work / name, Path(ROOT) / name)
            state[week] = after
            pending = state_path.with_suffix('.tmp')
            pending.write_text(json.dumps(state, indent=2) + '\n')
            os.replace(pending, state_path)
            shutil.rmtree(backup)
            print(week, after)


if __name__ == '__main__':
    main()
