for f in *.log; do
  # end the loop early when the file is empty
  [ -s "$f" ] || break
done
