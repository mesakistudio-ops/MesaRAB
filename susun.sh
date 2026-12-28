#!/bin/sh
# Menggabungkan isi folder sumber/ menjadi satu index.html
cd "$(dirname "$0")/sumber" || exit 1
{ sed -e '/<!--HURUF-->/{r font/huruf.html' -e 'd}' head.html
  echo '<script>{'; echo "'use strict';"
  cat data.js kel.js engine.js lib.js rumah.js model.js interior.js gambar.js export.js gk.js akun.js app.js
  echo '}</script></body></html>'; } > ../index.html
