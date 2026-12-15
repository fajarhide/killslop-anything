# Outage on 14 March: login failures for 38 minutes

Between 09:12 and 09:50 about a third of login attempts failed with a 502. Users who were already signed in were not affected.

## What happened

At 09:05 we rotated the signing key for session tokens. The new key was pushed to two of the three API servers. The third server missed the update because its config agent had been stopped during maintenance the week before and nobody started it again. Requests that the load balancer sent to that server failed when it tried to verify a token signed with the new key.

The error rate alert fired at 09:15. The person on call looked at the dashboards, saw that two servers were healthy, and assumed a network blip. At 09:40 a second alert fired for the same thing, and this time they compared the config on all three servers and found the old key. Restarting the config agent fixed it within two minutes.

## Why it took 38 minutes

The alert said "login error rate above 5%". It did not say which server the errors came from. Splitting the alert by server would have pointed at the problem in the first minute.

We also had no check that the config agent was running. It had been stopped for nine days.

## What we are changing

- Split the login error alert by server.
- Alert when a config agent has not reported in for an hour.
- Add a step to the key rotation runbook: confirm the key fingerprint on every server before switching signing over.

The first two are done. The runbook change is in review. We did not find anything wrong with the rotation itself; the key and the process were fine, and the outage came from one server that was quietly out of date.
