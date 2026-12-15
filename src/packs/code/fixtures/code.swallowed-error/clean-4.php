<?php
try {
    $db->save($row);
} catch (Exception $e) {
    // the audit table is optional on old installs
}
