# Wireframe: Login (all login types)

Single login screen supporting **email/password**, **SSO**, and **MFA** so all personas and login types can sign in. See [Authentication PRD](../../product/authentication.md) and [User management PRD](../../product/user_management.md).

---

## Layout (single page)

### 1. Branding and title

- **Logo / product name:** ReconSense (or tenant logo if white-label).
- **Title:** “Sign in” or “Sign in to ReconSense”.
- **Subtitle (optional):** “Enter your credentials to continue.”

### 2. Tenant / organization selector (optional)

- If multi-tenant and tenant is not in URL: **Dropdown or input** “Organization” or “Tenant” so user picks tenant first. SSO may be tenant-specific (e.g. “Acme Corp” → redirect to Acme IdP).
- If single-tenant or tenant from URL: omit.

### 3. Primary login options

**Option A — Email + password (default)**

- **Email:** Single line, type email, placeholder “you@company.com”.
- **Password:** Single line, type password, masked. Optional “Show password” toggle.
- **Remember me:** Checkbox (optional).
- **Primary CTA:** “Sign in” (full width or prominent).
- **Links:** “Forgot password?” (if email/password supported).

**Option B — SSO**

- **Button:** “Sign in with SSO” or “Sign in with your organization”. Click → redirect to IdP (or tenant-specific IdP). No email/password fields when SSO is used for that tenant.
- **Or:** Tab or toggle “Email” | “SSO” so user switches between email/password and SSO.

**Combined layout (recommended)**

- Show **Email** and **Password** fields with “Sign in” for email/password users.
- Below or above: divider “or”, then **“Sign in with SSO”** button for SSO users.
- If tenant selected and tenant is SSO-only: hide email/password, show only “Sign in with SSO”.

### 4. MFA step (when required)

- **After** successful first factor (password or SSO): if MFA is required for user/tenant/role, show **second screen or inline step**.
- **Title:** “Two-factor authentication” or “Enter verification code”.
- **Input:** 6-digit code (or “Use authenticator app”).
- **Optional:** “Remember this device” checkbox.
- **CTA:** “Verify” or “Continue”.
- **Link:** “Use a different method” (e.g. backup code) if supported.
- On success → redirect to app. On failure → “Invalid code. Try again.”

### 5. Errors and states

- **Invalid credentials:** Inline message below form or above: “Invalid email or password. Please try again.”
- **SSO error:** “Sign-in failed. Please try again or use email/password.”
- **Account locked / MFA required:** Clear message; direct to MFA step or support.
- **Loading:** Disable button, show spinner during sign-in or redirect.
- **Accessibility:** Labels for inputs; error announced to screen readers. See [Accessibility](../accessibility.md).

### 6. Footer (optional)

- “Contact support” or “Need help?” link.
- Copyright or tenant terms.

---

## Hierarchy summary

1. Branding and “Sign in”.
2. Tenant selector (if needed).
3. Email + Password + “Sign in” **or** “Sign in with SSO”.
4. Forgot password (email/password).
5. If MFA required: MFA step (code or app).
6. Errors inline; no stack traces.

---

## Responsive

- **Desktop:** Centered card or panel (e.g. max 400px width). Logo and form stacked.
- **Mobile:** Full-width form; same fields; “Sign in” and “Sign in with SSO” stacked. Touch-friendly inputs and button.

---

## References

- [User management PRD](../../product/user_management.md) (personas, roles, login types).
- [Authentication PRD](../../product/authentication.md), [Security and compliance](../../security_and_compliance.md).
- [Screen flows](../screen_flows.md) (Main flow: Login first).
