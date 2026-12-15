<?php
function fetch($url) {
    // Added retry to handle timeout
    return retry(3, fn () => http_get($url));
}
