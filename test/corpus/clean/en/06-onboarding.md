# Your first week

You will get access to the code, the chat, the ticket board and the staging servers on your first morning. Production access comes after two weeks, once you have shipped something to staging and someone has walked you through the deploy.

Day one is setup. Clone the main repository, run `make dev`, and open the app at port 8080. If `make dev` fails, that is a bug in our setup, not in your laptop; post the error in the team channel and someone will fix it with you. Every new person finds at least one.

On day two pick a ticket from the column labelled "first tickets". They are small on purpose: a wrong label, a missing log line, a test that is flaky on slow machines. The point is to go through the whole loop once: branch, change, test, review, merge, deploy to staging.

Reviews here are short and direct. If a reviewer asks for a change, they will say whether it blocks the merge. If they do not say, ask. Nobody minds.

We write things down. Decisions go in the decisions folder in the repo, one file each, with the date and the reason. When you wonder why something is built the way it is, look there first. When the answer is not there, ask, and then write it down for the next person.

Meetings: a fifteen minute standup at 09:30, a planning session every second Monday, and a demo on Friday afternoons where anyone can show what they shipped. You do not need to prepare slides. Showing the feature in the browser is better.

Lunch is at noon for most people, and the team eats together on Wednesdays. Come if you like.

By Friday you should have one change in staging and know who to ask about each part of the system. That is all we expect from the first week.
