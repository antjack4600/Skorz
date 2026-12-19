#!/usr/bin/env bash
set -euo pipefail
rm -rf dist-web
mkdir -p dist-web/web dist-web/src
cp -r web/* dist-web/web/
cp -r src/* dist-web/src/
# convenience root redirect page
cat > dist-web/index.html <<'HTML'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="refresh" content="0; url=./web/index.html">
  <title>Skorz</title>
</head>
<body>
  <p>Redirecting to <a href="./web/index.html">Skorz</a>...</p>
</body>
</html>
HTML
echo "Prepared dist-web"
