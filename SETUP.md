# Rishabh’s Red Squares README

This is an independent recreation of the GitSkins Red Squares design in your recording. It uses local SVGs for the graphics and ordinary links in the README for the project cards. The editor toolbar, feedback button and template picker in the video belong to the preview site.

## Put it on your profile

1. Open or [create a public repository named zenyxsa](https://github.com/new?name=zenyxsa). Sign in as `zenyxsa`.
2. Extract the ZIP. To keep the recorded stats, upload just **README.md** and the entire **assets** folder at the repository root. If you already have a README you want to keep, copy its existing text somewhere safe or merge the new markup into it.
3. Commit the files to the default branch and open [your profile](https://github.com/zenyxsa). The paths should look like `README.md` and `assets/hero.svg`. Keep the directory structure when uploading.

The SVGs already contain the animation. The page around the cards follows the visitor’s GitHub theme. A viewer that disables CSS animation or requests reduced motion gets the fully drawn design.

## Refresh the numbers daily

Include **src**, **profile.json** and **.github/workflows/refresh-profile.yml** alongside the files above. The easiest way is to commit all the extracted files with Git. If the web uploader skips the hidden folder, use GitHub’s **Add file → Create new file** option and paste the supplied workflow into that exact path.

In the repository, choose **Actions → Refresh profile → Run workflow** on the default branch to refresh immediately. It also runs daily at 02:23 UTC (7:53 AM IST). It uses the workflow’s built-in GitHub token and commits changed SVG files. The branch must allow the workflow to push. To keep only manual updates, remove the schedule block from the workflow.

The starting numbers, short IDs and heatmap are a visual snapshot reconstructed from the recording. The dates of individual tiles are approximate. The updater uses GitHub’s contribution calendar and totals, and counts stars and languages across public, non-fork repositories owned by the account. Language percentages use bytes from the top 20 languages in each repository. The latest three default-branch commits from distinct repositories supply the top log rows. The profile repository is excluded from that list. The last three IDs and the push animation are decorative. The featured projects stay in the order you chose.

## Customize the cards

Edit **profile.json** to change the display name, role, stack, repository names or project descriptions. Use A–Z, numbers, spaces, hyphens or underscores for the pixel name. The portrait is stored as a 48×48 color grid in **src/portrait.json**.

Run from the extracted folder using Node.js 22 or newer. No package installation is needed.

```sh
node src/build.mjs --readme
```

This regenerates the SVGs from the included snapshot and rewrites the README with your links and alt text. Leave off `--readme` to preserve hand edits to the Markdown. Add `--live` with a GitHub token in the `GITHUB_TOKEN` environment variable to use current data locally, or run the workflow after committing. Keep credentials out of the source files.

[GitHub profile README guide](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme) · [GitSkins](https://www.gitskins.com/)
