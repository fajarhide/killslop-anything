sync() {
  # TODO: drop the retry once the mirror serves HTTP/2
  rsync -a src/ dst/ || rsync -a src/ dst/
}
