# Repository instructions

## Delivery

- By default, commit every completed change and push it directly to `master` without asking for additional confirmation.
- An explicit instruction for the current task (for example, review only, do not commit, or use a separate branch) overrides this default.
- Check the relevant changes before pushing. Preserve unrelated work and never force-push `master`.
- Pushes to `master` deploy the website to GitHub Pages. After changing the site or deployment workflow, verify the workflow and public site before reporting deployment as complete.

## Website

- Keep the site simple: plain HTML, CSS and JavaScript, no build step.
- Maintain English and Russian content, light and dark themes, mobile layouts and keyboard accessibility.
- Follow `.impeccable.md` for design context. Write and edit project case studies by `.claude/skills/case-study/SKILL.md`. Do not invent biographical details or project results.

- Link only to repositories verified as publicly accessible without authentication. Do not link private repositories, even when available to the author.
- Manaraga work is the employer's, so handle it with extra care. On the site it is the cases `projects/railway`, `projects/partystation`, `projects/sdlc`, `projects/chat-sdk`, `projects/rag-challenge-3`, `projects/datasetgen` and the PARTYstation page in Writing. Other Manaraga projects (Lugano, CSI and any other) are not on the site; treat them the same way if they appear. Never mirror Manaraga's own site or case text one to one: write a short description in our words and link to the employer's case. Reuse the employer's images only with a credit link, keep the text superficial (no internal details of how the stack is wired, no internal status figures), and ask Emil before publishing anything new about Manaraga. Details are in `.claude/skills/case-study/SKILL.md`.
- Every item on the Writing list has its own static page under `writing/<slug>/`, in English and Russian, with a link to the original. After changing the list, run `python3 scripts/build_feed.py` to rebuild the Atom feeds; `scripts/check_site.py` fails when they are stale.
