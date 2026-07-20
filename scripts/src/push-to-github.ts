import { spawnSync } from "node:child_process";

/**
 * Pushes the current branch to github.com/neksell/neksell (origin).
 *
 * - Fetches the GitHub token fresh from the Replit GitHub connector on every
 *   run. The token is passed to git via an inline credential helper reading
 *   an environment variable -- it is never written to disk or printed.
 * - Pushes with --no-verify to skip the pre-push LFS hook. The repo's history
 *   contains stale LFS pointers for deleted backup archives (~3.2 GB) that
 *   must never be uploaded; reachable history itself has no large blobs.
 */
async function getGitHubToken(): Promise<string> {
  // Option 1: direct PAT stored as a Replit secret (most reliable for git push)
  if (process.env.GITHUB_TOKEN) {
    return process.env.GITHUB_TOKEN;
  }

  // Option 2: Replit connectors proxy (uses OAuth token via connector SDK)
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? "depl " + process.env.WEB_REPL_RENEWAL
      : null;

  if (hostname && xReplitToken) {
    const resp = await fetch(
      `https://${hostname}/api/v2/connection?include_secrets=true&connector_names=github`,
      {
        headers: { Accept: "application/json", "X-Replit-Token": xReplitToken },
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (resp.ok) {
      const data = (await resp.json()) as {
        items?: Array<{
          settings?: {
            access_token?: string;
            oauth?: { credentials?: { access_token?: string } };
          };
        }>;
      };
      const settings = data.items?.[0]?.settings;
      const token = settings?.access_token ?? settings?.oauth?.credentials?.access_token;
      if (token) return token;
    }
  }

  throw new Error(
    "No GitHub token found. Add a GITHUB_TOKEN secret (a GitHub Personal Access Token " +
      "with 'repo' scope) via the Secrets tab in your Replit project settings.",
  );
}

function run(cmd: string, args: string[], env?: NodeJS.ProcessEnv): number {
  const result = spawnSync(cmd, args, {
    stdio: "inherit",
    env: env ?? process.env,
  });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function runCapture(cmd: string, args: string[]): string {
  const result = spawnSync(cmd, args, { encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} failed: ${result.stderr?.trim()}`);
  }
  return result.stdout.trim();
}

async function main(): Promise<void> {
  const branch = runCapture("git", ["branch", "--show-current"]);
  if (!branch) {
    throw new Error("Could not determine current branch (detached HEAD?)");
  }

  const remote = "origin";
  console.log(`Syncing branch '${branch}' to ${remote} (github.com/neksell/neksell)...`);

  const token = await getGitHubToken();

  // Inline credential helper: git asks it for credentials and it answers from
  // the environment. The token never touches the filesystem or the command line.
  const helper = `!f() { echo "username=x-access-token"; echo "password=$GITHUB_PUSH_TOKEN"; }; f`;
  const env = { ...process.env, GITHUB_PUSH_TOKEN: token };
  const gitAuth = ["-c", `credential.helper=${helper}`];

  // Fetch the remote main so we know whether we can fast-forward.
  const fetchStatus = run("git", [...gitAuth, "fetch", remote, "main", "--no-tags"], env);
  if (fetchStatus !== 0) {
    throw new Error(`git fetch failed with exit code ${fetchStatus}`);
  }

  const localHead = runCapture("git", ["rev-parse", "HEAD"]);
  const remoteHead = runCapture("git", ["rev-parse", `${remote}/main`]);

  if (localHead === remoteHead) {
    console.log("GitHub is already up to date. Nothing to push.");
    return;
  }

  // Is the remote an ancestor of local HEAD? (fast-forward possible)
  const ancestorCheck = spawnSync("git", ["merge-base", "--is-ancestor", remoteHead, localHead]);
  const canFastForward = ancestorCheck.status === 0;

  const pushArgs = [
    ...gitAuth,
    "push",
    "--no-verify", // REQUIRED: skips the pre-push LFS hook (stale 3.2 GB LFS objects must not upload)
  ];

  if (!canFastForward) {
    // Replit's platform rewrites commit history when merging task work, so the
    // local history regularly diverges from what was last pushed. GitHub is a
    // backup mirror of this workspace, so overwrite it -- but only from the
    // remote state we just fetched (--force-with-lease guards against races).
    console.log("Histories diverged (platform rewrites commits on merge). Mirroring with --force-with-lease...");
    pushArgs.push(`--force-with-lease=refs/heads/main:${remoteHead}`);
  }

  pushArgs.push(remote, `${branch}:main`);

  const status = run("git", pushArgs, env);
  if (status !== 0) {
    throw new Error(`git push failed with exit code ${status}`);
  }

  console.log("Push complete. GitHub repo is up to date.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
