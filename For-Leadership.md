# For leadership

Members of **elected leadership** see everything a member sees, plus the tools for
running the tribe. These pages are gated to the leadership ring — a regular
member signing in never sees them, and never receives their code.

## The roll book

**[waccamaw.org/members/tribal-roll](https://waccamaw.org/members/tribal-roll)**

The roll book is the tribe's membership record. From here leadership can:

- look up members and their status,
- maintain the recordkeeper fields (fee status, **core member** flag for BIA
  reporting and constitutional compliance, and more),
- **convert an honorary member to a regular member**, which archives the old ID
  and issues the new one in one reviewed step.

The roll is the tribe's most sensitive data. It lives in an access-controlled
database, is backed up nightly (encrypted, off-site), and is never exposed to the
public site or to non-leadership members.

## The contact directory

**[waccamaw.org/members/contacts](https://waccamaw.org/members/contacts)**

A role-scoped view of contacts and lists, powered by the contact service. Access
is tiered — admin, viewer, or counts-only — so a person can be given exactly the
level of visibility their role needs and no more.

## Engagement

**[waccamaw.org/members/engagement](https://waccamaw.org/members/engagement)**

Tools for tracking how the tribe is engaging — the working area for outreach and
follow-up.

## The cost & usage console

**[waccamaw.org/members/usage](https://waccamaw.org/members/usage)**

One of orgware's promises is **honest cost transparency** — leadership should
always be able to see what the platform costs to run. The console shows, in real
time:

![The cost & usage console](images/06-usage.png)

- **Cloudflare usage** — Workers requests, database reads/writes and storage,
  file storage and operations, each metered against the free-plan limits, with a
  plain-language nudge if the tribe is approaching a paid tier (~$5/month).
- **Email** — how many member emails have gone out against the free allowance.
- **Backup health** — when the last successful backup ran.

The whole point: no surprises. The tribe can see that it's running a full member
platform for a few dollars a month, and knows in advance if that's about to
change.

> **Operator note:** the live Cloudflare panel needs a read-only
> `CF_ANALYTICS_TOKEN` set on the members-service. Until it's set, that panel
> shows "not connected" while the email and backup panels still work. See
> [How it's built](How-orgware-Is-Built#operator-notes).

## The rings, again

Everything on these pages is leadership-only because of **who you are**, resolved
at sign-in from the leadership allowlist and your role on the roll — not because
of a hidden link. A member who typed one of these URLs would simply be sent back
to the front door.

---

Next: [How it's built](How-orgware-Is-Built).
