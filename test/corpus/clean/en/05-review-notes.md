# Review notes for the payment retry change

I read the whole diff and ran the tests locally. Overall this is close. Three things before it goes in.

First, the retry loop sleeps for a fixed two seconds between attempts. If the payment provider is down, every worker will retry at the same moment and hit them together when they come back. Add jitter, something like a random delay between one and three seconds, and back off after each attempt.

Second, the loop retries on any exception. A card that was declined will fail the same way five times, and the customer waits ten seconds to see an error they could have seen at once. Retry only on timeouts and on the 503 status. The provider docs list which errors are safe to retry; the table is near the end of the page on idempotency.

Third, I could not find where the idempotency key is set. Without it, a retry after a timeout can charge the card twice, because the first request may have gone through even though we never saw the response. This is the one I would block on. The other two are improvements; this one is a bug that costs real money.

Smaller things, not blocking:

- The log line on each retry prints the full request body, including the last four digits and the expiry date. Drop the body and log the order id.
- `retry_count` starts at 1 in one place and 0 in another. Pick one.
- The test for the timeout path mocks the clock, which is good, and the test for the decline path does not, which makes it take ten seconds. Mock it there too.

Happy to pair on the idempotency part if that helps. I wrote the one in the refund path last year and remember where the traps are.
