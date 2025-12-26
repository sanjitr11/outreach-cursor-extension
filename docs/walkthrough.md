# Verification Walkthrough: Enhanced Context Extraction

## Initial Setup (Loading the Extension)
If this is your first time running the extension:
1.  **Build** the project:
    ```bash
    npm run build
    ```
2.  Open Chrome and go to `chrome://extensions`.
3.  Toggle **Developer mode** (top right switch).
4.  Click **Load unpacked** (top left button).
5.  Select the **`dist`** folder in your project directory:
    `.../outreach-cursor-extension/dist`

## Prerequisites
- Extension must be rebuilt (`npm run build`).
- Extension must be reloaded in `chrome://extensions` (click the refresh icon on the card).

## Steps
1.  **Navigate** to a LinkedIn User Profile (e.g., your own or a connection's).
2.  **Open** the "Outreach Cursor Agent" extension popup (click the puzzle icon).
3.  **Click** the "Generate Draft" button in the popup center.
4.  **Observe**:
    - The popup should update to show "Target: [Name]".
    - A draft message should appear in the textarea.

## Deep Verification (Console)
To ensure all fields (Experience, Activity, etc.) were scraped correctly (since the UI currently only shows Name):
1.  Right-click anywhere on the LinkedIn page -> **Inspect**.
2.  Go to the **Console** tab.
3.  Look for the log: ORANGE/YELLOW text `[Outreach Agent] Extracted: {Object}`.
4.  Expand the Object and verify:
    - [x] `name`: Correct name
    - [x] `about`: Not empty (if profile has one)
    - [x] `education`: Array with schools
    - [x] `experience`: Array with roles
    - [x] `recentActivity`: Array with post text (if visible on profile)

> [!NOTE]
> If you don't see the log, make sure to refresh the LinkedIn page *after* reloading the extension in chrome://extensions.
