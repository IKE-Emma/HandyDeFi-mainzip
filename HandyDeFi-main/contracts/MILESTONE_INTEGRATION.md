# Escrow with Milestone Tracking - Integration Guide

## Overview
Enhanced escrow contract with on-chain milestone tracking, immutable audit trails, and dispute resolution. All job progress is recorded on Movement Network Bardock, creating trustless proof of work completion.

## Key Features

### 1. **On-Chain Milestone Submission**
- Freelancer submits milestone completion with message
- Automatically recorded with timestamp and proof
- Client can review complete history on-chain

### 2. **Immutable Dispute Evidence**
- Both parties can file disputes with evidence hash (IPFS)
- All dispute messages permanently recorded
- Admin resolves with full audit trail

### 3. **Automatic Payment Release**
- Once all milestones approved, funds automatically release
- No manual intervention needed
- Event emission triggers frontend payment confirmation

### 4. **On-Chain Audit Trail**
Every action emits events:
- `EscrowCreatedEvent` - Job created with milestones
- `MilestoneSubmittedEvent` - Work submitted for review
- `MilestoneApprovedEvent` - Client approved, funds ready
- `MilestoneRejectedEvent` - Client rejected with reason
- `DisputeFiledEvent` - Dispute filed with evidence
- `DisputeResolvedEvent` - Admin resolution

## Milestone Status Flow

```
NOT_STARTED (0)
    ↓
IN_PROGRESS (1)
    ↓
SUBMITTED (2)
    ├→ APPROVED (3) → Payment Release ✓
    └→ REJECTED (4) → Resubmit
```

## Integration with All-Work DeFi

### Frontend Changes Needed

1. **Post Job Page** - Update to include milestones:
```typescript
// Instead of: amount, deadline
// Now: milestones = [{title: "Design", description: "..."}]
const milestoneTitles = ["Design Phase", "Development", "Testing"];
```

2. **Seller Dashboard** - Add milestone submission:
```typescript
// Show pending milestones
// Button: "Submit Work" → Transaction popup
// Uploads completion message + evidence hash to IPFS
```

3. **Buyer Dashboard** - Add milestone approval:
```typescript
// Show submitted milestones
// Buttons: "Approve" or "Reject with reason"
// On approval → funds released automatically
```

4. **Job History** - Display on-chain events:
```typescript
// Pull milestone events from blockchain
// Show immutable proof of all work submissions
```

## Deployment

### 1. Compile
```bash
cd contracts
aptos move compile --profile movement-testnet
```

### 2. Publish Enhanced Contract
```bash
aptos move publish \
  --profile movement-testnet \
  --assume-yes \
  --gas-unit-price 100
```

### 3. Initialize Store
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow_milestones::init_escrow \
  --assume-yes
```

## API Endpoints to Add

```typescript
// POST /api/jobs/:id/submit-milestone
{
  escrow_id: u64,
  milestone_id: u64,
  completion_message: string,
  evidence_hash: string  // IPFS hash
}

// POST /api/jobs/:id/approve-milestone
{
  escrow_id: u64,
  milestone_id: u64
}

// POST /api/jobs/:id/reject-milestone
{
  escrow_id: u64,
  milestone_id: u64,
  reason: string
}

// POST /api/jobs/:id/file-dispute
{
  escrow_id: u64,
  message: string,
  evidence_hash: string  // IPFS
}
```

## Gas Costs (Approximate)

- Create Escrow: 1200 gas units
- Submit Milestone: 800 gas units
- Approve Milestone: 600 gas units
- Reject Milestone: 500 gas units
- File Dispute: 700 gas units
- Resolve Dispute: 600 gas units

## Benefits

✅ **Trustless** - No platform trust needed, trust blockchain instead
✅ **Immutable** - Complete history permanently recorded
✅ **Transparent** - All transactions verifiable on Movement Explorer
✅ **Automated** - Payment release triggered automatically
✅ **Auditable** - Disputes resolved with complete evidence trail

## Testing Milestones

### Test 1: Create Escrow with 3 Milestones
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow_milestones::create_escrow_with_milestones \
  --args \
    address:<FREELANCER> \
    u64:300000000 \
    string:"job-001" \
    string:"Design" \
    string:"Development" \
    string:"Testing" \
  --assume-yes
```

### Test 2: Submit Milestone
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow_milestones::submit_milestone \
  --args \
    address:<ESCROW_STORE> \
    u64:1 \
    u64:0 \
    string:"Completed design mockups" \
  --assume-yes
```

### Test 3: Approve Milestone
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow_milestones::approve_milestone \
  --args \
    address:<ESCROW_STORE> \
    u64:1 \
    u64:0 \
  --assume-yes
```

## Next Steps

1. Deploy contract to Movement Testnet
2. Update PostJob form to accept milestone list
3. Create SellerDashboard milestone submission UI
4. Create BuyerDashboard milestone approval UI
5. Add event listener to sync on-chain events to database
6. Update job history to show immutable milestone proof
