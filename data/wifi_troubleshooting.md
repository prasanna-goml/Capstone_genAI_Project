# Corporate Wi-Fi Connectivity & Troubleshooting Guide

## 1. Corporate Wireless Networks
Our corporate offices provide two primary wireless networks:
* **Corp-Secure (802.1X Enterprise)**: High-speed, encrypted wireless network for company-managed laptops and mobile devices with access to internal subnets and printers.
* **Corp-Guest**: Isolated network with standard internet access for visitors, contractors, and personal devices. Requires a web browser captive portal sponsor approval.

## 2. Connecting to Corp-Secure

### Automatic Connection (MDM Managed)
If your device is enrolled in company MDM (Intune / Jamf), the **Corp-Secure** Wi-Fi profile and enterprise root CA certificate (`Corp-RootCA-2024.cer`) are pushed automatically.
1. Select **Corp-Secure** from your Wi-Fi network list.
2. If prompted, select **EAP-TLS** or **PEAP (MSCHAPv2)**.
3. Use your Corporate SSO Username (`firstname.lastname@company.com`) and Corporate Password.
4. Accept and trust the server certificate (`radius.corp.company.internal`).

## 3. What Should I Do If My Laptop Is Not Connecting to Wi-Fi?

Follow these sequential troubleshooting steps:

### Step 1: Toggle Wi-Fi and Restart Network Adapter
1. Turn your Wi-Fi radio OFF, wait 10 seconds, and turn it back ON.
2. In Windows: Go to **Settings > Network & Internet > Advanced network settings > Network reset**.
3. In macOS: Turn Wi-Fi off, open Terminal and run:
   ```bash
   sudo ifconfig en0 down && sudo ifconfig en0 up
   ```

### Step 2: Forget Network and Reconnect
Cached authentication tokens can become corrupt following a corporate password change:
* **Windows**: Go to **Settings > Network & Internet > Wi-Fi > Manage known networks**, find **Corp-Secure**, click **Forget**, then reconnect.
* **macOS**: Go to **System Settings > Wi-Fi > Advanced**, click the `...` menu next to **Corp-Secure**, select **Remove From List**, then reconnect.

### Step 3: Flush Local DNS & Release/Renew DHCP Lease
Stale IP or DNS configurations can prevent internet routing even if Wi-Fi appears connected:
* **Windows (PowerShell as Admin)**:
  ```powershell
  ipconfig /flushdns
  ipconfig /release
  ipconfig /renew
  ```
* **macOS / Linux (Terminal)**:
  ```bash
  sudo killall -HUP mDNSResponder
  sudo ipconfig set en0 DHCP
  ```

### Step 4: Check Enterprise Certificate Status
If your machine missed MDM sync, your enterprise Wi-Fi certificate might be missing or expired:
1. Open the **Company Portal** app (Windows) or **Self Service** app (macOS).
2. Search for **"Re-install Corporate Wi-Fi Certificate"** and click **Install / Run**.
3. Restart your laptop and attempt reconnection.

### Step 5: Verify MAC Randomization Is Disabled
Enterprise 802.1X networks require consistent hardware MAC addresses for network access control (NAC):
* In Windows Wi-Fi settings for Corp-Secure, toggle **"Random hardware addresses"** to **Off**.
* In iOS / Android / macOS settings for Corp-Secure, set **"Private Wi-Fi Address"** to **Off** or **Fixed**.

## 4. Still Unable to Connect?
If steps 1–5 do not resolve the issue:
* Visit the **IT Tech Bar (Building A, 2nd Floor)** for immediate hardware diagnostics.
* Use a USB-C Ethernet adapter located at all hot-desks and conference rooms.
* Open an urgent ticket via Slack `#it-wifi-help` or email `it-support@company.com`.
