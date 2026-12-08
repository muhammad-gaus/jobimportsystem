# 06 --- SOP: GitHub Deploy Key, SSH, and Commit Identity

## Push permission issue

A read-only Deploy Key allows repository cloning/fetching but does not
allow pushing.

## Corrective procedure

1.  Create a dedicated SSH key pair on EC2 if needed.
2.  Add the **public** key in GitHub repository Settings → Deploy keys.
3.  Enable write access only if EC2 must push to the repository.
4.  Keep the private key on EC2 and restrict file permissions.
5.  Configure `~/.ssh/config` to use the correct key for GitHub.
6.  Test:

``` bash
ssh -T git@github.com
git remote -v
git status
```

7.  Push only to the intended branch and confirm GitHub reflects the
    commit.

## Commit author identity

If Git/Vercel flags commit author identity:

``` bash
git config user.name
git config user.email
```

Set a GitHub-verified email for the relevant repository if needed:

``` bash
git config user.name "Your GitHub display name"
git config user.email "your-verified-email@example.com"
```

Replace placeholders with the user's own values; do not document private
identity values.

## Security rules

-   Never paste or commit private SSH keys.
-   Never upload `.env`.
-   Use least privilege: read-only deploy key is preferable when pushes
    are not required.
-   Avoid sharing SSH verbose logs without reviewing them for sensitive
    paths or information.
