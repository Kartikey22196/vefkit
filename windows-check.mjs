import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pullRebase, stagedBytes } from "./dist/archive/git.js";
import { redactText } from "./dist/archive/secrets.js";
const M = "aB3dE6gH9jK2mN5p";
const url = "https://" + "hooks.slack.com" + "/services/" + "T" + M.slice(0, 12) + "/B" + M.slice(0, 12) + "/" + M.repeat(2).slice(0, 24);
const repo = path.join(mkdtempSync(path.join(tmpdir(), "vefkit-")), "archive");
mkdirSync(repo);
const git = (...a) => execFileSync("git", a, { cwd: repo, stdio: "pipe" });
git("init", "-q", "-b", "main");
const show = (name, run) => { try { run(); console.log(name, "OK?"); } catch (e) { console.log(`== ${name}\n${e.message}`); } };
const n = url.replace("://", ":/");
for (const remote of ["./" + n, "../" + n, path.join(repo, url), "file:///" + path.join(repo, url).replaceAll("\\", "/")]) {
  try { git("remote", "remove", "origin"); } catch {}
  git("remote", "add", "origin", remote);
  show("raw   " + remote, () => git("pull", "--rebase"));
  show("vefkit", () => pullRebase(repo));
}
