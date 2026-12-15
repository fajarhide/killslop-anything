#!/bin/sh

# Helper functions below must not call exit, the trap handles cleanup.
log() {
  echo "$@" >&2
}
