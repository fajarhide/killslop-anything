deploy() {
  rsync -a dist/ host:/srv
}

deploy
