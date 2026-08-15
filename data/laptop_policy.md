# Corporate Laptop & Hardware Asset Policy

## 1. Purpose & Scope
This policy outlines the guidelines regarding company-issued laptops, peripherals, hardware refresh schedules, loaner devices, and asset returns.

## 2. Standard Hardware Provisioning
All full-time and contract employees are provisioned with enterprise-grade laptops based on their job role:
* **Software Engineering & Data Science**: Apple MacBook Pro 16" (Apple Silicon M-Series, 36GB Unified Memory, 1TB SSD) or Dell XPS 15 / ThinkPad P1 (64GB RAM, Core i9 / RTX 4070, 1TB SSD).
* **Product, Design, & Marketing**: Apple MacBook Pro 14" (18GB Unified Memory) or Dell Latitude 7440 (32GB RAM).
* **Operations, Sales, & HR**: Dell Latitude 5440 (16GB RAM, 512GB SSD) or Apple MacBook Air 13".

## 3. Hardware Refresh Cycle
* Company laptops are eligible for standard hardware refresh every **3 years (36 months)** from the original issue date.
* IT Asset Management automatically notifies employees 60 days before their 3-year refresh milestone with a catalog of available upgrade configurations.
* Early hardware upgrades require Director-level budget approval and a business justification submitted through the Jira IT Portal.

## 4. How Many Days Can You Keep a Company Laptop?
* **Assigned Primary Laptop**: You keep your assigned primary laptop for the entire duration of your employment with the company.
* **Temporary Loaner Laptop**: If your primary laptop is undergoing repair or replacement, you can checkout a loaner laptop for a maximum of **14 calendar days**.
  * If repairs take longer than 14 days, the IT Helpdesk will extend the loaner period in 7-day increments or designate the loaner as your permanent replacement device.
* **Offboarding & Departure**: Upon separation or resignation from the company, all corporate laptops and peripherals must be returned to IT Asset Management within **7 calendar days** of the last working day. Prepaid return shipping kits are mailed to remote employees.

## 5. Security & Device Management Requirements
* All laptops must remain enrolled in the company MDM (Mobile Device Management) system (**Jamf Pro** for macOS, **Microsoft Intune** for Windows).
* Full Disk Encryption (FileVault on macOS, BitLocker on Windows) must remain enabled at all times.
* Do not disable company endpoint detection & response (EDR) agents (**CrowdStrike Falcon**).
* Operating system updates must be installed within 14 days of security release announcements.

## 6. Lost, Stolen, or Damaged Devices
* **Reporting**: If your laptop is lost or stolen, report it immediately (within 2 hours) to `security-incident@company.com` and the IT Helpdesk so remote lock/wipe protocols can be triggered.
* **Accidental Damage**: All devices include accidental damage coverage (AppleCare+ Enterprise or Dell ProSupport Plus). Submit a repair ticket via `#it-hardware-support` or visit the Tech Bar on the 4th floor.
