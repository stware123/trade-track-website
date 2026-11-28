# Staging email and abuse protection setup
Prepared 28 November 2026. Configuration not applied. Do not change production or enable public signup.

## 1. Resend
Create or use an approved Resend account at https://resend.com/. Verify the sending domain using the exact DNS records from https://resend.com/domains. Preserve existing mail routing, SPF and DMARC; never replace existing records blindly. Proposed sender accounts@trade-track.co.uk (or dedicated authentication subdomain after approval). Verify SPF/DKIM/DMARC alignment and supplier terms. Disable click/open tracking on authentication messages. Create a restricted sending API key for staging only. Keep key in provider/Supabase dashboard, never source code, chat or frontend.

## 2. Supabase staging
Select commercial-v831-staging; verify ref jdxzfjjldbexdqyzssmc before changing anything. Production ref vgkklfhnkklbtafsfxye must remain untouched.
Open Authentication > SMTP settings. Use custom SMTP: host smtp.resend.com, port 465 (implicit TLS; use 587 with STARTTLS if required), username resend, password the staging sending key, sender name TradeTrack, verified sender address. Require email confirmation. In Auth email templates use auth-confirmation-email.html for confirm signup, subject Verify your TradeTrack email address. Preserve password recovery and email-change templates; review separately. Proposed OTP expiry 900 seconds, minimum resend interval 60 seconds, initial email quota 30/hour subject to provider limits. Verify actual settings and permitted redirect origins before enabling.

## 3. CAPTCHA
Recommended Cloudflare Turnstile managed widget. Create a staging widget restricted to the actual staging host. Enter secret only in staging Supabase Auth Bot and Abuse Protection settings; frontend receives site key only. IMPORTANT: enabling Auth CAPTCHA can also affect existing sign-in and password reset flows, so integrate/test those paths in the staging app before enabling the setting. Never toggle production CAPTCHA before corresponding clients are ready. Add narrowly scoped CSP script/frame permissions and staging API connect-src only after review. Reset challenge after each attempt; never log tokens. Configure server-side Auth rate limits, not just client cooldown.

## 4. Closed test procedure
Keep both registration flags false and activation allowlist empty until configuration and legal versions are reviewed. Use an approved test mailbox; no customer data. Test signup email, incorrect/expired code, resend, duplicate signup, cross-device OTP, activation allowlist, correct terms versions, duplicate activation, first login and recovery. Verify delivery in provider logs without exposing OTP. Record evidence and rollback settings. Do not claim SMTP/CAPTCHA verified from config flags alone.
 
References: https://supabase.com/docs/guides/auth/auth-smtp ; https://supabase.com/docs/guides/auth/auth-captcha ; https://supabase.com/docs/guides/auth/rate-limits ; https://resend.com/changelog/smtp-service
