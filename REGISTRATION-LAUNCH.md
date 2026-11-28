# Registration launch checklist
- Staging only: configure Auth email confirmations, verified SMTP sender, CAPTCHA, rate limits and exact HTTPS redirect URL.
- Deploy a staging-only activation page. Confirm verified user explicitly approves company/contact names; metadata is not authorization.
- Expose provisioning RPC only after abuse controls, expiry enforcement and duplicate checks pass. No public RPC currently exists.
- Complete terms/privacy links and acceptance recording before opening.
- Registration remains disabled in HTML, CSP and JS; do not change until all gates pass.
- Test successful signup, email confirmation, expired link, repeated signup, cross-device verification, duplicate activation, expired trial, existing member denial, and mobile browsers.
- Never put service-role credentials on the website. Do not copy staging config into production.
