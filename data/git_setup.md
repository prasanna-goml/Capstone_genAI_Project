# Enterprise Git Configuration & Version Control Guidelines

## 1. Overview
All corporate source code is hosted on our enterprise code hosting platform (**GitHub Enterprise** at `https://github.corp.company.internal`). All engineers must configure Git adhering to corporate identity and cryptographic signing standards.

## 2. Steps to Configure Git

### Step 1: Install Git
Ensure you have the latest LTS Git release installed:
* **macOS**: `brew install git`
* **Windows**: `winget install --id Git.Git -e --source winget` (or download from official git-scm)
* **Linux (Ubuntu/Debian)**: `sudo apt update && sudo apt install git -y`

### Step 2: Set Global User Name and Corporate Email
You must use your official corporate email address for all commits:
```bash
git config --global user.name "Firstname Lastname"
git config --global user.email "firstname.lastname@company.com"
```
*Note: Commits with personal email addresses (e.g., `@gmail.com`) will be rejected by corporate pre-receive hooks.*

### Step 3: Configure Default Branch & Credential Helper
Set default branch to `main` and enable the Git credential helper:
```bash
git config --global init.defaultBranch main
git config --global credential.helper store
```
On macOS: `git config --global credential.helper osxkeychain`
On Windows: `git config --global credential.helper manager`

### Step 4: Generate and Add SSH Key
We require **Ed25519** SSH keys for repository access:
1. Generate the key pair:
   ```bash
   ssh-keygen -t ed25519 -C "firstname.lastname@company.com" -f ~/.ssh/id_ed25519_corp
   ```
2. Start the SSH agent and add the key:
   ```bash
   eval "$(ssh-agent -s)"
   ssh-add ~/.ssh/id_ed25519_corp
   ```
3. Copy the public key to your clipboard:
   * **macOS**: `pbcopy < ~/.ssh/id_ed25519_corp.pub`
   * **Windows**: `Get-Content ~/.ssh/id_ed25519_corp.pub | Set-Clipboard`
   * **Linux**: `cat ~/.ssh/id_ed25519_corp.pub`
4. Go to `https://github.corp.company.internal/settings/keys`, click **"New SSH Key"**, paste the key, and click **Add SSH Key**.
5. Test the connection:
   ```bash
   ssh -T git@github.corp.company.internal
   ```

### Step 5: Configure Mandatory Commit Signing (GPG or SSH)
All pull requests require signed commits:
```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519_corp.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true
```

## 3. Global `.gitignore` Setup
Avoid accidentally committing secrets, `.env` files, or OS artifacts:
```bash
git config --global core.excludesfile ~/.gitignore_global
```
Add common ignores to `~/.gitignore_global`:
```text
.DS_Store
Thumbs.db
.env
.env.local
*.pem
*.key
node_modules/
__pycache__/
.venv/
```
