# Task Execution Plan

Task: Refactor POST /ecomm/api/v1/carts to enforce idempotent add-to-cart behavior: validate request at route/controller, move business rules into cart service, persist idempotency key in data layer with unique constraint per user+product+key, prevent duplicate writes under concurrent requests, update GET /ecomm/api/v1/carts/:cartId response to include idempotency metadata, add retry/timeout handling for external dependency calls, add structured logs and metrics, and add tests for happy path, duplicate submission, race condition, and rollback on partial failure.
Target API: POST /ecomm/api/v1/carts
Plan mode: MODIFY

## Steps
1. [modify_controller] `controllers/cart.controller.js` - Graph-guided update for `function:controllers/cart.controller.js#create` in `controller` layer

## Allowed files
- `controllers/cart.controller.js`
