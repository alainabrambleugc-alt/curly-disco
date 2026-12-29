# Dashboard records

Read before you write. Existing documents need `ifVersion` from your latest read. Use `update` with only the fields you are changing, so edits made on the dashboard are kept. Never overwrite `subject`, `body` or follow-ups unless asked: the creator may have edited them. Add `updatedAt` (ISO time) to every write.

## `brands/<slug>` (lowercase brand name with hyphens)

| Field | Value |
|---|---|
| `name`, `site`, `niche` | Site starts with `https://` |
| `why` | One or two sentences on the fit |
| `score` | 1 to 10, sorts the review list |
| `status` | `review`, `approved`, `sending`, `sent`, `replied`, `negotiating`, `booked`, `paid`, `passed` |
| `route` | `email` or `form` |
| `formUrl` | For `form` |
| `contact` | `{name, role, email, source}`. `source` is the page the address was read on |
| `hawaii` | Ships to Hawai'i: `yes` or `unknown` |
| `caution` | Anything to check before saying yes |
| `subject`, `body`, `followup1`, `followup2` | Plain text. Forms need `body` only |
| `foundAt`, `sentAt`, `repliedAt`, `bookedAt`, `paidAt`, `nextFollowUp` | `YYYY-MM-DD`, creator's local date |
| `followupsSent` | 0, 1 or 2 |
| `threadId`, `threadUrl` | From Gmail |
| `nextStep` | Short text shown in the pipeline |
| `fee` | Number in dollars, once agreed |
| `passReason` | Why it was ruled out |

## `settings/goals`

`{pitches, deals, income}`, all per month. Only the creator sets these.

## `settings/profile`

`{name, bio, niches, facts[], voice, portfolio, baseRate, rules[], alsoPitching[], unsure[]}`

- `facts`: the only claims allowed in a pitch.
- `alsoPitching`: services that pitch under the creator's name, as `{name, gmailSearch}`.
- `unsure`: facts that conflict or need confirming. Never use these in a pitch.
