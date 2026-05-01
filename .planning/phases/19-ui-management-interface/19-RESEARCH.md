# Research: Phase 19 — UI Management Interface

## Technical Focus
1. **shadcn/ui AlertDialog**: Installation and usage patterns for confirmation dialogs.
2. **Hover Overlay Patterns**: Implementing a "hover-to-reveal" action button in the bottom-right corner of a `Card` component using Tailwind's `group` and `opacity` classes.
3. **Event StopPropagation**: Ensuring that clicking the delete button or interacting with the dialog does not trigger other card-level events (like opening the history chart).

## Findings (Pre-analysis)
- **AlertDialog**: We need to run `pnpm dlx shadcn@latest add alert-dialog`.
- **Card Integration**: The `Card` component should have the `group` class. The delete button will be an absolute-positioned element or a regular element in the footer with `opacity-0 group-hover:opacity-100`.
- **Icon**: Using `Trash2` from `lucide-react` is the standard for destructive actions.
- **State Cleanup**: When the backend emits `device_deleted`, the frontend store needs a corresponding action to filter out that device ID from its local arrays.

## Component Structure
`DeleteDeviceDialog` will be a wrapper around `AlertDialog`. It will take `id` and `name` as props and call the backend `DeleteDevice(id)` method upon confirmation.
