# Wireframe: User profile / Account

Screen for **any logged-in user** (all personas) to view their profile and, where applicable, change password or manage MFA. See [User management PRD](../../product/user_management.md).

---

## 1. Entry

- **Trigger:** Header menu (user avatar or name) → “Profile” or “Account” or “Settings” (when not Admin, this can be “My account” to avoid confusion with Settings → config).
- **Breadcrumb:** Profile (or Account).
- **H1:** “Profile” or “My account”.

---

## 2. View: Read-only info

- **Email:** Value (read-only). Set by Admin; user cannot change email here.
- **Display name:** Value (read-only or editable per product; if editable, inline edit or small form).
- **Role:** Value (read-only). e.g. “Maker”, “Checker”, “Admin”. Explains what they can do.
- **Tenant:** Value (read-only). e.g. “Acme Corp”.
- **LOB access (if restricted):** e.g. “LOB A, LOB B” or “All LOBs” (read-only).

All personas see the same structure; values depend on their account.

---

## 3. Actions (by login type)

**If user signed in with email/password**

- **Change password:** Section “Password” with button “Change password”. Click → modal or inline: Current password, New password, Confirm new password. Validate (match, policy). Submit → “Password updated.”
- **Forgot password** flow is from login page, not profile.

**If MFA is available (TOTP)**

- **Section “Two-factor authentication”:** Status “Enabled” or “Disabled”.
- If disabled: Button “Enable two-factor authentication” → flow (scan QR or enter key, then enter code to verify).
- If enabled: Button “Disable” (with confirm) or “Manage” (e.g. view backup codes, regenerate).
- Optional: “Remember this device” is per session, not stored in profile.

**If user signed in with SSO only**

- No “Change password” (password managed at IdP). Optional message: “You sign in with [Org] SSO. To change password, use your organization’s portal.”
- MFA may still be manageable here or at IdP depending on product choice.

**Logout**

- Button “Sign out” or “Log out” (header or profile page). No confirmation required (or optional confirm).

---

## 4. Layout and hierarchy

1. **Profile info** (email, name, role, tenant, LOB) — read-only.
2. **Password** (if email/password): Change password.
3. **Two-factor authentication** (if applicable): Enable/disable or manage.
4. **Sign out.**

Sections can be collapsible (see [UI patterns](../ui_patterns.md)) with summary when collapsed.

---

## 5. Access and responsive

- **Access:** Any authenticated user. No Admin required.
- **Responsive:** Stack sections on mobile; same actions. Touch-friendly buttons.

---

## References

- [User management PRD](../../product/user_management.md)
- [Login wireframe](login.md) (MFA, forgot password)
- [Security and compliance](../../security_and_compliance.md) (password, MFA)
