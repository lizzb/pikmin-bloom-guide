# Pikmin Bloom guide — pass subagent profile

Read first by the shared subagents `pass-builder`, `pass-verifier` and `pass-triager` and by the
shared `run-queue` skill. Where this file and a shared agent file disagree, this file wins.

- **Roadmap heading:** `#### PB-<n> — <title> — <S/M/L> / Conf:<H/M/L>` in `roadmap.md`. One queue
  only: `plans/PB-1-run-queue.md`.
- **Public repo.** Never commit anything private: personal ticks or checklist links, spreadsheet
  links, secrets, or the local Discord files named in `AGENTS.md`.
- **No database, no server, no accounts.** A static site built by `python3 tools/build_site.py`.
- **Commits:** plain `git` on `main`, staging files by path. Finish by pushing: the push deploys the
  site. Trailer `Co-Authored-By: Claude <model> <noreply@anthropic.com>` for the model that ran.
- **Never delete;** archive instead.
- **Verification:** `node tools/test_bloom_engine.js` passes, the build runs, and the changed page is
  used in a browser at phone width (375 px) from `python3 -m http.server --directory _site`. After the
  push, check that the Pages deploy succeeded and the live page has the change. A builder who did all
  of that marks the pass VERIFIED and the VERIFY row is skipped.
- **Game facts** cite a source and follow the handbook's confidence tags. Open questions about the game
  stay in `guide/handbook-skeleton.md`; questions for the owner go in the queue as Qn.
