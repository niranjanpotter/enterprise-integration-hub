# Website Post-Change Verification Rule (`D:\enterprise-integration-hub`)

After finishing any edits to this website (or its companion sites `D:\mulesoft-hub` and `D:\niranjanpotter.github.io`):

1. Run `python D:\mulesoft-hub\scripts\verify_all_sites_post_change.py --fix` to keep the 17-item Quick Tool Switcher numbering, search placeholder, `llms.txt`, `llms-full.txt`, `feed.xml`, and `sitemap.xml` synchronized across all pages.
2. Run `python D:\mulesoft-hub\scripts\verify_all_sites_post_change.py --check` and ensure exit code `0`.
3. Stage explicit changed files only (never `git add -A`) and push with `$env:GIT_TERMINAL_PROMPT="0"`.
4. After deployment propagates, run `python D:\mulesoft-hub\scripts\verify_all_sites_post_change.py --check --live` and ensure exit code `0`.
5. Submit any new/updated URLs to IndexNow (`key: e7a9c4b2f1d84e6093a5b7c8d1e2f3a4`) and keep all configs on **\$0 free** tiers.
