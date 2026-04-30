# Research: Phase 12 — UI Filtering & Search Logic

## Technical Focus
1. **Zustand Computed State**: Best way to implement "Selectors" or derived state for filtering in Zustand. Should we filter inside the Store or in the `App.tsx` component?
2. **Fuzzy Search Implementation**: Simple `String.includes()` vs. more complex regex. *Recommendation: .toLowerCase().includes() is sufficient for this stage.*
3. **Multi-dimensional Intersection**: Implementing a clean logical flow for `Array.filter()` that combines category, room, and search query.
4. **React Performance**: Ensuring that typing in the search bar doesn't cause lag in the UI rendering of device cards.

## Findings (Pre-analysis)
- **Store Structure**: Adding `activeCategory: 'all'`, `activeRoom: null`, and `searchQuery: ''` to the store.
- **Filtering Flow**:
  1. Start with `lights` and `sensors`.
  2. Filter by `activeCategory` (mapping "light" tab to `lights` array, etc.).
  3. Filter by `activeRoom` (if not null).
  4. Filter by `searchQuery` matching `.name`, `.id`, or `.room`.
- **UI Feedback**: Using `framer-motion` (if available) or standard CSS transitions for smooth filtering transitions. *Note: We stick to Tailwind/shadcn defaults for now.*

## UI Mapping
- Sidebar Category "light" -> Show only `lights` array.
- Sidebar Category "sensor" -> Show only `sensors` array.
- Sidebar Category "security" -> Show only devices with type "security".
- Sidebar Room "Living Room" -> Show devices with `.room === 'Living Room'`.
