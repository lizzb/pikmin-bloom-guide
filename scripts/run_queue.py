#!/usr/bin/env python3
"""Shim: the run-queue status script is shared (~/.claude/skills/run-queue/run_queue.py)."""
import os, runpy
from pathlib import Path
os.environ["RUN_QUEUE_ROOT"] = str(Path(__file__).resolve().parent.parent)
runpy.run_path(os.path.expanduser("~/.claude/skills/run-queue/run_queue.py"), run_name="__main__")
