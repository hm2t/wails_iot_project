# Research: Phase 14 — Room Aliases

## Technical Focus
1. **SQLite `Room` Table**: Designing a simple schema `(Location string PK, Alias string)` to store the mapping.
2. **Frontend State Management**: How to efficiently store and look up room aliases in the Zustand `device-store`. Should it be a Map/Record or an Array?
3. **UI/UX for Inline Editing**: Implementing a hover-to-edit pattern in the Sidebar without disrupting the click-to-filter behavior of the room items.

## Findings (Pre-analysis)
- **Database Schema**: A dedicated `Room` struct in GORM: `type Room struct { Location string \`gorm:"primaryKey" json:"location"\`; Alias string \`json:"alias"\` }`.
- **State Management**: Storing rooms as an array `Room[]` in the Zustand store is fine, but a helper getter like `getRoomAlias(location)` or pre-computing a `Record<string, string>` map in the store makes rendering faster.
- **Sidebar Integration**: The sidebar item needs to be split: clicking the main area filters the room, clicking the edit icon opens the modal. We can use a flex container with `group` and `group-hover:opacity-100` for the edit button.
- **Initial Data Load**: `GetInitialState` should be expanded to also return the current list of room aliases, so the frontend has them immediately upon startup.
