# Most of our caches were never hit

Last month I added hit and miss counters to every cache in the service. There are eleven of them. Four had a hit rate under five percent, and one had never served a single hit since it was added two years ago.

The one that never hit cached user profiles by email address. Every caller looks users up by id. Someone added the cache for a feature that was later removed, and the cache stayed, using memory and adding a lookup to every request.

The four with low hit rates had a different problem. Their keys included a timestamp rounded to the second, so two requests a second apart never shared an entry. Rounding to the minute would have been fine for all four, and for two of them the data changes once a day, so rounding to the hour would work.

I deleted the profile cache and fixed the keys on the other four. Memory use on each server dropped by about 300 MB. Response times did not change in any way we could measure, which tells you how much the caches were helping.

What I took from this is boring. A cache without a hit counter is a guess. We now add the counter in the same change that adds the cache, and a dashboard lists every cache with its hit rate for the last week. Once a quarter someone looks at the bottom of that list.

There is a cost to this. Counters add a little overhead, and the dashboard is one more thing to keep working. For us it is worth it: the alternative was eleven caches and no idea which ones did anything.

If you want to try this on your own service, start with the oldest cache. In our case age was the best predictor of being useless.
