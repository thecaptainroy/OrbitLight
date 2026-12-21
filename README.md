# OrbitLight

A quiet Chrome new tab page with live Google suggestions, bookmarks, tab groups and recently closed tabs in one search box.

<p align="center">
  <img src="docs/orbitlight.gif" width="640" alt="Typing quantum computing in OrbitLight and navigating Google suggestions">
</p>

## Features

- Type a query and press Enter to search Google, or use ↓ to choose from up to five live suggestions
- Search bookmarks by title, URL or folder path
- Jump to an open tab group, which expands and focuses it
- Restore web tabs from Chrome’s 25 most recent closed sessions
- Filter results to Bookmarks, Tab Groups or Recent
- Results stay current as your browser data changes
- The sky animation stops when your system asks for reduced motion

## Keyboard

| Key | Action |
| --- | --- |
| `↑` `↓` | Move through results |
| `Enter` | Open the selected result |
| `⌘ Enter` or `⌘` click | Open a bookmark or Google search in a new tab |
| `Esc` | Clear the search and filter |

## Permissions

| Permission | Used for |
| --- | --- |
| `bookmarks` | Searching your bookmarks |
| `sessions` | Listing and restoring closed tabs |
| `tabs` | Finding and focusing tabs |
| `tabGroups` | Listing and expanding groups |
| `suggestqueries.google.com` | Fetching live search suggestions |

**Privacy** · In the main search box, OrbitLight sends what you type to Google after a short pause, starting at two characters. Suggestion requests omit cookies. Your bookmarks, groups and recent tabs are matched locally. Choose **Bookmarks**, **Tab Groups** or **Recent** before typing to search locally without sending a query to Google.

## Install

1. Clone this repository or [download the ZIP](https://github.com/thecaptainroy/OrbitLight/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the project folder.
4. Open a new tab.
