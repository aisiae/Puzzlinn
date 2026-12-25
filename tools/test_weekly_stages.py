import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from datetime import datetime
from zoneinfo import ZoneInfo
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('weekly', Path(__file__).with_name('weekly_stages.py'))
weekly = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weekly)


class WeeklyTests(unittest.TestCase):
    def test_completed_week_does_not_launch_generators(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'tools').mkdir()
            week = datetime.now(ZoneInfo('Asia/Seoul')).strftime('%G-W%V')
            (root / 'tools/weekly-stages-state.json').write_text(json.dumps({week: {}}))
            with patch.object(weekly, 'ROOT', directory), patch('sys.argv', ['weekly']), patch.object(weekly.subprocess, 'run') as run:
                weekly.main()
                run.assert_not_called()

    def test_interrupted_publication_restores_every_file(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'tools').mkdir()
            backup = root / '.weekly-stages-backup'
            for name in weekly.FILES:
                path = backup / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text('original')
                (root / name).write_text('partial')
            (backup / 'week').write_text('2000-W01')
            with patch.object(weekly, 'ROOT', directory), patch('sys.argv', ['weekly']), patch.object(weekly, 'stage_counts', side_effect=RuntimeError('stop after recovery')):
                with self.assertRaises(RuntimeError):
                    weekly.main()
            for name in weekly.FILES:
                self.assertEqual((root / name).read_text(), 'original')
            self.assertFalse(backup.exists())


if __name__ == '__main__':
    unittest.main()
