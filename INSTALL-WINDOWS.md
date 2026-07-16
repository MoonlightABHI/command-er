# Windows install note

Command-ER v3 ships with the public npm registry configured in `.npmrc` and the lockfile references `registry.npmjs.org`.

Recommended install:

```cmd
cd C:\Users\<you>\Downloads\command-er-v3\command-er-v3
npm config set registry https://registry.npmjs.org/
npm install --registry=https://registry.npmjs.org/
npm run db:generate
npm run db:seed
npm run dev
```

Open:

```text
http://localhost:3000
```

If Windows reports locked folders from a previous install, close VS Code, terminals, browser dev servers, and File Explorer windows opened inside `node_modules`, then run:

```cmd
taskkill /F /IM node.exe
rmdir /s /q node_modules
npm cache verify
npm install --registry=https://registry.npmjs.org/
```

Do not run `npm audit fix` until the app is installed and running.
