# Support directory: candidate organizations for the owner to check

**Who:** the owner. **Why:** the support directory is empty, so "How can I help?" is empty on every profile and the home page's "Find a credible way to help" panel leads to an empty page (OWNER_REVIEW open question 5). Choosing an organization is an editorial decision. The coding agent only suggests names and checked that each website answers; it reviewed nothing against the criteria and makes no claim about any organization (D-072).

**Nothing here is published.** An organization or link shows on the site only after an admin adds it in `/admin/support` and approves it (D-018).

## Candidates
Each name is tied to species of this catalogue by its own name or the title of its home page. "Automated check" is what a plain request from the agent got on 2026-12-13. A 403 or 500 often means the site blocks automated requests, not that it is down: open it in a browser.

| ✓ | Organization | Website | Automated check (2026-12-13) | Species in this catalogue |
|---|---|---|---|---|
| ☐ | Red Panda Network | https://redpandanetwork.org | HTTP 500: open in a browser | Red panda |
| ☐ | Snow Leopard Trust | https://snowleopard.org | 200, "Home - Snow Leopard Trust" | Snow leopard |
| ☐ | Save the Rhino International | https://www.savetherhino.org | 200, "Save the Rhino International" | Black, Sumatran, Javan, greater one-horned and white rhinoceros |
| ☐ | International Rhino Foundation | https://rhinos.org | 200, "… International Rhino Foundation" | the same rhinoceroses |
| ☐ | Sea Turtle Conservancy | https://conserveturtles.org | 200, "Sea Turtle Conservancy" | Hawksbill, green, leatherback, loggerhead, Kemp's ridley and olive ridley turtles |
| ☐ | Borneo Orangutan Survival Foundation | https://www.orangutan.or.id | 200, "Borneo Orangutan Survival Foundation" | Bornean orangutan |
| ☐ | Philippine Eagle Foundation | https://www.philippineeaglefoundation.org | 200, "Philippine Eagle Foundation" | Philippine eagle |
| ☐ | Dian Fossey Gorilla Fund | https://gorillafund.org | HTTP 403: open in a browser | Eastern gorilla |
| ☐ | Cheetah Conservation Fund | https://cheetah.org | 200, "Cheetah Conservation Fund" | Cheetah |
| ☐ | Painted Dog Conservation | https://www.painteddog.org | 200, "Painted Dog Conservation" | African wild dog |
| ☐ | Ethiopian Wolf Conservation Programme | https://www.ethiopianwolf.org | 200, "Home" | Ethiopian wolf |
| ☐ | Save the Elephants | https://savetheelephants.org | 200, "Save the Elephants" | African bush elephant, African forest elephant |
| ☐ | Kākāpō Recovery (New Zealand Department of Conservation) | https://www.doc.govt.nz/our-work/kakapo-recovery/ | 200, "Kākāpō Recovery" | Kakapo. A government programme: decide whether it fits "independent organizations" on `/support` |
| ☐ | Vulture Conservation Foundation | https://4vultures.org | HTTP 403: open in a browser | Egyptian, hooded, white-backed and Indian vultures. Check which species it works on before linking it to any of them |

## What to check for each (the criteria on `/support`, D-018)
- The link is https and goes to the organization's own site, not a third-party fundraising page.
- The page does what the link says (donate, volunteer, adopt, learn, advocate).
- Who runs it, from the site itself. The review checks the link, not how effective the organization is, and claims no tax deductibility.
- Pick the page you will link to (for example a donate or "get involved" page), not just the home page, and write the description in your own words.

## How to add one
1. `/admin/support`: add the organization, then its link (action type, https URL, short description). Both start as **pending**. Approve both. The link then shows on `/support`.
2. To show it on a species profile: open the species' draft in `/admin`, add the link's id under "Advanced" → support links, save, submit and publish. Several species already have a fresh draft waiting (the environment and name fixes, COMPLETED_TASKS 2026-12-13). Adding the link to that same draft publishes both changes together.
3. Run `npm run links:check` now and then. It records each link's HTTP status and disables nothing.
