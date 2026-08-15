# Corporate VPN Configuration & Troubleshooting Guide

## 1. Overview
The enterprise Virtual Private Network (VPN) allows authorized employees to securely access internal corporate networks, staging servers, and internal web portals from remote locations.

## 2. Supported VPN Clients
We support two primary VPN solutions depending on your operating system:
* **Cisco AnyConnect Secure Mobility Client**: Recommended for Windows and macOS users.
* **WireGuard Client**: Recommended for Linux developers and high-throughput engineering tasks.

## 3. Server Gateways
Connect to the server closest to your geographical location:
* **North America (East)**: `vpn-useast.corp.company.internal`
* **North America (West)**: `vpn-uswest.corp.company.internal`
* **Europe & UK**: `vpn-eu.corp.company.internal`
* **Asia Pacific**: `vpn-apac.corp.company.internal`

## 4. First-Time Setup Instructions
1. Download the **Cisco AnyConnect** client from the internal IT Self-Service Portal (`https://itportal.corp.company.internal/downloads`).
2. Install the application and restart your machine if prompted.
3. Open Cisco AnyConnect, enter your regional gateway address (e.g., `vpn-useast.corp.company.internal`), and click **Connect**.
4. When prompted, enter your Corporate SSO Username (`firstname.lastname@company.com`) and your Corporate Password.
5. Approve the Two-Factor Authentication (2FA) push notification sent to your **Okta Verify** or **Duo Mobile** application.

## 5. How to Reset Your VPN Password
Your VPN credentials are synchronized with your primary Corporate SSO Identity:
1. Navigate to the self-service identity manager at `https://id.company.com/reset-password`.
2. Enter your employee email address and complete the multi-factor challenge.
3. Choose a new password conforming to corporate standards (minimum 14 characters, including uppercase, lowercase, numbers, and special symbols).
4. Wait 3 to 5 minutes for directory replication across all regional VPN gateways.
5. If your account is locked due to multiple invalid attempts, contact the IT Service Desk via Slack at `#it-helpdesk` or call `+1-800-555-0199` to unlock your account.

## 6. Common VPN Issues & Troubleshooting

### Issue 1: "Login Failed / Invalid Credentials"
* **Solution**: Check if your SSO password expired (90-day expiration cycle). Confirm you are entering your full email address and that caps lock is off.

### Issue 2: "VPN Gateway Unreachable / Connection Timeout"
* **Solution**: Ensure your local internet connection is active. Some hotel or public Wi-Fi networks block UDP port 443 or IPsec. In AnyConnect settings, enable **"Always-on SSL Fallback"** (TCP port 443).

### Issue 3: DNS Resolution Fails While Connected
* **Solution**: Flush your local DNS cache:
  * **Windows**: Open PowerShell as Admin and run `ipconfig /flushdns`
  * **macOS**: Run `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`
  * **Linux**: Run `sudo systemd-resolve --flush-caches`

### Issue 4: Split-Tunneling Policy
* Corporate traffic (to `*.corp.company.internal` and internal subnets `10.0.0.0/8`, `172.16.0.0/12`) is routed through the VPN tunnel. General internet traffic (such as YouTube or streaming) does not route through the corporate VPN.
