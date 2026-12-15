<?php
function dump(array $row): string {
    return json_encode($row);
}
error_log(print_r($row, true));
$logger->dump($row);
Debug::dd($row);
echo "var_dump(x) is for debugging";
class Request {
    public function dump(array $keys = []) {
        dump($keys !== [] ? $this->only($keys) : $this->all());
        return $this;
    }

    public function dumpHeaders() {
        dump($this->headers());
        return $this;
    }
}
