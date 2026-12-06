# Kids' corner 3D games: source

`js/kids3d.js` is built from these files with esbuild and three.js 0.170:

    npm i three@0.170.0 esbuild
    npx esbuild kids-src/entry.js --bundle --format=esm --minify --target=es2019 --outfile=js/kids3d.js

After rebuilding, bump the `kids3d.js?v=` number in `index.html`.
