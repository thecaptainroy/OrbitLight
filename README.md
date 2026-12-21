# OrbitLight

A quiet Chrome New Tab page with one search box for your bookmarks, open tab groups and recently closed tabs, set over an animated pixel sky.

<p align="center">
  <img src="docs/orbitlight.gif" width="640" alt="OrbitLight’s search box over an animated night sky">
</p>

## Features

- Search bookmarks by title, URL or folder path
- Jump to an open tab group, which expands and focuses it
- Restore web tabs from Chrome’s 25 most recent closed sessions
- Filter results to Bookmarks, Tab Groups or Recent
- Search Google when nothing local fits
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

Search runs locally. Choosing the Google result sends your query to Google.

## Install

1. Clone this repository or [download the ZIP](https://github.com/abhii-roy/OrbitLight/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the project folder.
4. Open a new tab.
