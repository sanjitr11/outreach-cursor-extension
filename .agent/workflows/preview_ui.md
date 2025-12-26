---
description: Preview the extension UI in a browser tab
---
# UI Preview Workflow

This workflow allows you to run the extension's popup UI in a standard browser tab for rapid design iteration without reloading the Chrome extension.

## 1. Start the Dev Server
Run the following command to start the Vite development server:
```bash
npm run dev
```

## 2. Open the Preview
Open your browser and navigate to:
[http://localhost:5173/src/popup/index.html](http://localhost:5173/src/popup/index.html)

> **Note:** The port `5173` is default. Check the terminal output if it's different.

## 3. Using Dev Mode
In this mode, the extension runs with **mock data**:
-   **Extraction**: Clicking "Generate Context" will load a dummy profile ("Test User").
-   **Generation**: Clicking "Write First Draft" will produce a placeholder draft after a short delay.
-   **Chat**: Sending a message will return a simulated "thinking" response and update the draft with a mock modification.

This allows you to style and test the UI components without needing the full extension context or LLM connection.
