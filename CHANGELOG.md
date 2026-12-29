# Changelog

All notable changes to claude-permission-doctor are written here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

- `lint --fail-on` explains a failing exit code on stderr with a count by severity. With `--json`, the report includes `failOn` on both passes and failures and stderr stays empty.

## [1.1.1] - 2026-12-05

- `why`, `lint` and `suggest` follow Claude Code 2.1.337. Three answers changed since 2.1.312, found when CI's oracle turned red on 2.1.337 (7 of the table's rows) and bisected by installing versions side by side (2.1.312, 2.1.316 to 2.1.319, 2.1.323 to 2.1.326, 2.1.328, 2.1.331, 2.1.337):
  - From **2.1.319**, `LANG`, `LC_ALL` and `LC_CTYPE` in front of a command are stepped over by an allow rule only with a locale-shaped value (`C`, `POSIX`, `UTF-8`, a name ending `.UTF-8`). `LANG=1 mytool a` under `Bash(mytool *)` asks; 2.1.318 and older ran it. `why` says so.
  - From **2.1.324**, a variable set in the command asks unless it is on the short safe list: `x=1`, `A=1; B=2`, `x=1; mytool a` and the variable of a `for` loop (`for i in 1 2; do mytool a; done` under `Bash(mytool *)`) ask; 2.1.323 and older let a single plain assignment and a covered `for` loop through. A new finding, `variable-set`, says it; a rule that spells out the whole line, or a bare `Bash(*)`, still lets it through.
  - From **2.1.326**, a `[[` behind a variable (`NODE_ENV=test [[ -f a ]]`) asks and no rule helps; 2.1.325 and older ran it. A new finding, `keyword-after-assignment`.
- The oracle's table has 42 new rows for these (`env-locale`, and more rows in `env-safe`, `compound-statements`, `assignments` and `env-prefix-readonly`), and seven rows now expect the newer answer, with the version in their note. On Windows with 2.1.337 every pair agrees except the three Windows-only rows of [#3](https://github.com/nrzz/claude-permission-doctor/issues/3).
- Not part of this: Claude Code also asks about some characters in the value of a listed variable (`TZ=a@b mytool a`); that is the same on 2.1.318 and 2.1.337 and `why` does not know it yet ([#5](https://github.com/nrzz/claude-permission-doctor/issues/5)).

## [1.1.0] - 2026-10-28

- `lint`: `--fail-on error|warn|note` exits 1 when findings of that severity or worse are present.
- Contributed by [@yoreva-01](https://github.com/yoreva-01) in [#2](https://github.com/nrzz/claude-permission-doctor/pull/2), for the good first issue [#1](https://github.com/nrzz/claude-permission-doctor/issues/1).
- The README's test count is the runner's again: 1,985 automated tests (1,991 with the 6 helper files), 1,896 passed on Windows without a binary. It had said 1,981 before the pull request's four tests.

## [1.0.1] - 2026-10-28

- `why`, `lint` and `suggest` follow Claude Code 2.1.309 and newer: a deny or ask rule also matches a program given by its path by its name. `Bash(rm *)` now refuses `/bin/rm x`, `/usr/bin/rm x` and `./rm x`, also behind `sudo` and in a compound line, where 2.1.308 and older asked about them (bisected with 2.1.302, 2.1.307, 2.1.308, 2.1.309, 2.1.310, 2.1.311 and 2.1.312). An allow rule still matches the path as written, and a rule that names the path (`Bash(/bin/rm *)`) does not catch `rm x`. When an allow rule misses only because of the path, `why` says so. The oracle's table holds 11 new rows for it, and its row for `/bin/rm nothing` under `deny Bash(rm *)` now expects deny; CI's oracle had turned red on it with 2.1.312.
- The Windows test jobs pass again: the skill test read SKILL.md with the line endings of a Windows checkout (CRLF) since `.gitattributes` was dropped for the plugin directory.
- README: the oracle re-run on Windows with Claude Code 2.1.312, and the three Windows-only rows it disagrees on (see "What was verified").

## [1.0.0] - 2026-10-15

- First release. `show` lists every permission rule that applies (managed, user, project, local settings) with its file, line and kind, and which rule overrides it. `why` takes a command and says, part by part, which rule allows, asks or denies it or why none matched, and the one rule that would stop the prompt. `lint` finds rules Claude Code skips or ignores, duplicates, shadowed rules, dead literal rules and the `ls:*` / `ls *` mix; `--fix` removes dead and duplicate rules after a backup, `--dry-run` shows the plan. `suggest` proposes prefix rules from the commands that ran without a rule in your transcripts; `--write` adds them after a backup. `restore` puts a backup back. `--json` everywhere, `--markdown` for the skill.
- `why` also answers for Read, Edit and Write on a file, WebFetch on a URL and any other tool by name, and for PowerShell commands.
- A plugin with one user-only skill, `/permission-doctor:check`.
- Every verdict was put to Claude Code 2.1.295 through its own binary: a table of rule-and-command pairs is run against it by `test/oracle.test.mjs` (CI runs it on Linux and macOS with the npm package). Where the binary and the docs differ, the binary was followed and the README says where.

[1.1.1]: https://github.com/nrzz/claude-permission-doctor/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/nrzz/claude-permission-doctor/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/nrzz/claude-permission-doctor/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/nrzz/claude-permission-doctor/releases/tag/v1.0.0
