#!/bin/sh
# Heredoc bodies with a quoted or escaped tag are data, not comments.
cat <<\EOF > a.conf
# ==========
key=1
# end if
EOF
cat <<'EOF' > b.conf
# ==========
EOF
cat <<"EOF" > c.conf
# ==========
EOF
cat <<-\EOF > d.conf
	# ==========
	EOF
