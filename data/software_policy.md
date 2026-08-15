# Corporate Software Approval, Procurement, & Installation Policy

## 1. Overview & Objectives
To safeguard corporate intellectual property and adhere to software licensing compliance, all software installed on company-managed devices must follow the IT procurement and authorization standards.

## 2. Pre-Approved Software Catalog (Self-Service)
Employees can self-install pre-approved standard software without prior manager authorization through the enterprise self-service application (**Company Portal** on Windows or **Jamf Self Service** on macOS):
* **Web Browsers**: Google Chrome Enterprise, Mozilla Firefox, Microsoft Edge, Brave.
* **Productivity & Communication**: Slack, Zoom, Microsoft Teams, Microsoft 365 / Office Suite, Notion, Miro.
* **Development Tools**: Visual Studio Code, Git, Docker Desktop (Standard Edition), Postman, PyCharm Community Edition, IntelliJ IDEA Community, Node.js (LTS), Python (official distributions).
* **Design & Utilities**: Figma Desktop, 1Password, Rectangle / Magnet, VLC Media Player.

## 3. What is the Process for Requesting Software Installation?

For any commercial, licensed, or specialized software not in the Self-Service catalog, follow these 4 steps:

### Step 1: Submit Software Request in Jira Service Desk
1. Navigate to `https://itportal.corp.company.internal/servicedesk/software-request`.
2. Provide the following information:
   * Software name, vendor, and requested version.
   * Specific business justification and project name.
   * Number of user licenses needed.
   * Total estimated cost (per user or annual subscription).

### Step 2: Manager & Budget Approval
* Requests with an annual license cost under **$500/year** require direct manager approval.
* Requests exceeding **$500/year** automatically route to Department VP / Finance for budget allocation.

### Step 3: Security & Privacy Architecture Review (SecOps)
* For SaaS products, cloud tools, or software that processes customer data, the IT Security team conducts a third-party risk assessment (SOC 2, ISO 27001, GDPR compliance review). Review turnaround is typically 3 to 5 business days.

### Step 4: License Provisioning and MDM Deployment
* Once approvals are complete, the IT Software Asset team assigns your enterprise license via Single Sign-On (SSO) or pushes the installer directly to your device via Microsoft Intune or Jamf Pro.

## 4. Temporary Administrator Privileges (PIM)
* Direct permanent local admin access is restricted for security compliance.
* If an engineer requires elevated privileges for tasks such as driver installation, local virtualization, or development dependencies, submit a request via the **IT Privileged Identity Management (PIM)** tool.
* Approvals grant temporary **4-hour local administrator access** with automated audit logging.

## 5. Prohibited Software
The following categories are strictly forbidden on all company hardware:
* Unapproved peer-to-peer file sharing or torrent clients (BitTorrent, uTorrent).
* Unauthorized consumer cloud storage sync clients (personal Dropbox, iCloud sync with personal Apple ID).
* Commercial software with cracked, keygen, or pirated licenses.
* Cryptocurrency mining software.
