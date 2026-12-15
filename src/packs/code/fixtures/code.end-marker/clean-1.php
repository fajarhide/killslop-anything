<?php
while (($n = read($fd)) > 0) {
    // end of input is reached when read() returns 0
    consume($n);
}
