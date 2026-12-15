deploy() {
  rsync -a dist/ host:/srv
}
# end function

deploy
