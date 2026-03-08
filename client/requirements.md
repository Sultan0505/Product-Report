## Packages
lucide-react | Icons for the UI
react-hook-form | Form state management
@hookform/resolvers | Form validation integration
zod | Schema validation
date-fns | Date formatting

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["var(--font-sans)"],
  display: ["var(--font-display)"],
}

API endpoints used:
GET /api/inventory
POST /api/inventory
PATCH /api/inventory/:id
DELETE /api/inventory/:id
DELETE /api/inventory/article/:article
POST /api/inventory/clear
GET /api/reports/pdf
