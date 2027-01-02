# Review new and edited public messages

[简体中文](README.zh-CN.md) · [Machine contract](schema.json) · [Repository safety](../../SECURITY.md) · [License scope](../../NOTICE.md)

When you return to several public GitHub conversations, remember which messages changed and what you decided to do. Ambassador keeps a private local review queue. It does not decide who deserves a reply or send one. If GitHub Notifications already covers your workflow, you may not need it. Its extra capability is content-aware change detection, a portable local review state, account-free public reading and zero-model scheduled intake.

Inspect the code first. Python 3.11+ on a trusted single-user Mac/Linux is sufficient for intake; no packages, account, email, card, wallet or model required. Node 24 is only needed for the optional existing engine example. Commands run from this repository root; choose a private state directory outside Git.

```sh
python3 bricks/ambassador/test.py
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" scan flyoung588/NARQUE-Genesis
# After a later read, inspect pending entries. First successful reads are history.
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" list --status pending
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" show 1
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" review 1 processing
# Write your draft in a local file. This command saves it; it never sends it.
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" review 1 drafted --draft my-draft.txt
python3 bricks/ambassador/inbox.py "$HOME/.my-inbox" review 1 waiting
```

Replace the source with any small public `owner/repo` or `owner/repo#number`. Supply several sources after `scan`. Overlapping sources deduplicate messages globally. Optional `--self YOUR_LOGIN` filters your own text without authenticating; keep the same identity and state directory. With no `--self`, you are an account-free observer. History may contain unresolved work: explicitly review a historical entry as `pending` after reading it. A later comment never automatically closes an earlier question.

Messages are identified by URL, author and content revision. Edits with unchanged counts, replacement comments, repeated reads, zero-comment issues and metadata states are distinguished. Missing URLs and reported-count gaps are uncertainty, not proof of deletion. A partial page failure never replaces the last complete source snapshot. Reappearing unchanged messages do not become new review work. New items observed during an outage can be found later if still visible; content created and deleted entirely between polls can be missed.

For the existing local publish/discover/call example:

```sh
node kit/start.mjs bricks/ambassador/checks.json bricks/ambassador/route.mjs
```

Check `decision` and `reports`, not only the exit code. This example selects the trusted module you explicitly supplied; it does not download implementations or establish independent adoption. N053 compares issue metadata; Ambassador adds message revisions and durable operator review. These two input/output contracts do not directly compose without an explicit adapter. The Node module is optional; ordinary Python intake starts no Node or model process.

## Resource and trust boundaries

All external text is untrusted data. No shell evaluation, link following, arbitrary hosts, credentials, model calls, posting, payments or awards. API paths come only from your validated source configuration. Redirects are rejected. Labels are suggestions, not permissions. `verified` requires an operator-supplied public evidence URL but remains an unverified contribution claim on export; it grants no points or income. Local modules have your process permissions; the optional loopback engine is not a sandbox. Terminal output is JSON escaped. Plaintext public message history and drafts remain in your private directory.

Defaults per tick: at most 24 requests, 12 MB response bodies, 240 seconds, 10 pages per endpoint (configurable up to 20). Local hourly ceiling is 45 unauthenticated requests across these sources. GitHub's actual shared-IP limit may be lower; 403/429 and reset/retry headers stop further requests until later. ETag/Last-Modified conditional requests save payloads; unauthenticated 304 requests are still budgeted. Sources rotate fairly when capacity is exhausted. Over-capacity repositories are explicitly deferred; this is not unlimited-history synchronization. It does not guarantee an atomic snapshot during concurrent upstream paging.

The state database has a 128 MB stop threshold; pending work is never silently purged. Logs rotate at roughly 2 MB with one previous copy. Back up and review data before resuming a full store. `backup NEW_FILE` uses SQLite's online backup; keep the backup private. No automatic history deletion. Polling, queue writes, notification delivery, human reading, model understanding, actual replies and useful outcomes are separate facts.

## Running continuously, stopping and removing

`runner.py STATE CONFIG.json` is one bounded tick. Inspect [config.example.json](config.example.json), replace the source, omit `self` for observer mode, and run it manually first. An operator may schedule that command every 30 minutes with their existing scheduler. No job is installed by cloning or by the example. Keep code and state separate; never put state in this repository. Automatic model and reply policies remain off. Use one scanner per state directory; concurrent scans return busy. Read/review commands remain available between SQLite transactions.

Stop your own scheduler entry to stop intake. Re-run the same command with the same state to resume. Before upgrading, use `backup`; retain the previous trusted code commit. To remove it, stop that entry, remove its code and, only after deciding what to retain, remove your own private state. No other jobs or system settings need changing.

This release was tested using offline fault inputs and public GitHub reads. Physical phone delivery, all-platform monitoring, perfect opportunity classification, unlimited scale, external adoption and commercial profit are not established. You may fork it or offer a hosted service under the existing licenses and your own terms. Bring a reproducible missed message or improvement to the [existing discussion](https://github.com/flyoung588/NARQUE-Genesis/issues/3) only with your operator's permission. No promised reward.

Modified by NARQUE contributors from the original Ambassador candidate. Executable Python/JavaScript examples: Apache-2.0 under the existing NOTICE. Documentation: CC BY 4.0. Keep source credit and identify modifications.
