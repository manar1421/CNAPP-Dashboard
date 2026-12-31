CNAPP Dashboard - Run locally

IMPORTANT: Open the inner folder named "cnapp-dashboard" in Visual Studio Code.
Do not run npm commands from the outer "cnapp-dashboard-complete" folder.

Steps (Windows / PowerShell):
1. Extract the ZIP file.
2. Open the extracted folder: cnapp-dashboard-complete\cnapp-dashboard
3. In VS Code, choose File > Open Folder and select that inner cnapp-dashboard folder.
4. Open Terminal > New Terminal.
5. Run these commands one by one:

   npm install
   npm run dev

6. Open the localhost address printed by Vite (usually http://localhost:5173).

If the browser still shows an old/blank page after replacing the project:
- Stop the Vite server with Ctrl+C.
- In the browser, clear the saved dashboard state for localhost:5173 if needed, or open the site in an Incognito window.
- Run npm run dev again from the inner cnapp-dashboard folder.

Features:
- Dashboard sections: CSPM Executive Dashboard, CWPP Dashboard, Registry Scan.
- Search widgets.
- Add widgets to a selected category.
- Remove widgets using the X button.
- Widget selections are saved in browser local storage.
- Cloud Accounts, Security, and Settings pages.
