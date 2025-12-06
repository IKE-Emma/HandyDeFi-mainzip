# All-Work DeFi Escrow Contract - Deployment Guide

## Overview
Production-ready escrow contract for the All-Work DeFi marketplace on Movement Network Bardock testnet. Supports dual-confirmation, milestone-based payments, and multiple token types (MOVE, USDC, WEUSD).

## Features
✅ Dual-confirmation escrow (client + freelancer)
✅ Milestone-based payment release
✅ Multi-token support (MOVE, USDC, WEUSD)
✅ Event emission for transparency
✅ Dispute resolution support
✅ Refund mechanisms

## Prerequisites
```bash
# Install Aptos CLI
curl -fsSL "https://aptos.dev/scripts/install_cli.py" | python3

# Verify installation
aptos --version
```

## Setup

### 1. Initialize Movement Network Configuration
```bash
aptos config set-global-config --config-type default
aptos config add-profile --profile movement-testnet \
  --network custom \
  --rest-url "https://fullnode.bardock.movementlabs.xyz/v1" \
  --faucet-url "https://faucet.bardock.movementlabs.xyz"
```

### 2. Create or Import Account
```bash
# Create new account
aptos account create-account --profile movement-testnet

# Or import existing
aptos account import-key --profile movement-testnet \
  --input-file <path-to-private-key>
```

### 3. Fund Account from Faucet
```bash
aptos account fund-with-faucet --profile movement-testnet
```

## Deployment

### 1. Compile Contract
```bash
cd contracts
aptos move compile --profile movement-testnet
```

### 2. Publish Contract
```bash
aptos move publish \
  --profile movement-testnet \
  --assume-yes \
  --gas-unit-price 100
```

**Note:** Save your contract address from the deployment output. You'll need it for function calls.

### 3. Initialize Escrow Store
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow::init_escrow \
  --assume-yes
```

## Testing

### Create Escrow
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow::create_escrow \
  --args \
    address:<FREELANCER_ADDRESS> \
    u64:100000000 \
    u8:1 \
    string:"job-001" \
    u64:1 \
  --assume-yes
```

**Arguments:**
- `freelancer_address`: Address of freelancer
- `amount`: Amount in smallest unit (1 MOVE = 100,000,000 octas)
- `token_type`: 1=MOVE, 2=USDC, 3=WEUSD
- `job_id`: Job identifier string
- `milestone_count`: Number of milestones (usually 1 for simple jobs)

### Client Confirms Milestone
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow::client_confirm_milestone \
  --args \
    address:<ESCROW_STORE_ADDRESS> \
    u64:<ESCROW_ID> \
  --assume-yes
```

### Freelancer Confirms Milestone
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow::freelancer_confirm_milestone \
  --args \
    address:<ESCROW_STORE_ADDRESS> \
    u64:<ESCROW_ID> \
  --assume-yes
```

### Release Payment
```bash
aptos move run \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow::release_milestone_payment \
  --args \
    address:<ESCROW_STORE_ADDRESS> \
    u64:<ESCROW_ID> \
  --assume-yes
```

### Check Escrow Status
```bash
aptos move view \
  --profile movement-testnet \
  --function-id <YOUR_ADDRESS>::escrow::get_escrow_details \
  --args \
    address:<ESCROW_STORE_ADDRESS> \
    u64:<ESCROW_ID>
```

## Integration with Frontend

### 1. Transaction Types
Add to your transaction confirmation system:
```typescript
export type TransactionType = 
  | 'create_escrow' 
  | 'client_confirm' 
  | 'freelancer_confirm' 
  | 'release_payment'
  | 'refund_escrow';
```

### 2. Example Call
```typescript
const createEscrow = async (
  freelancerAddress: string,
  amountInOctas: number,
  jobId: string
) => {
  const tx = {
    type: 'post_job',
    from: userAddress,
    to: freelancerAddress,
    fromAmount: amountInOctas / 100_000_000, // Convert to MOVE
    fromToken: 'MOVE',
    txHash: generateHash(),
  };
  
  // Show confirmation modal
  setPendingTransaction(tx);
  
  // Call contract function
  await aptos.transaction.submit.simple({
    sender: userAddress,
    data: {
      function: `${CONTRACT_ADDRESS}::escrow::create_escrow`,
      typeArguments: [],
      functionArguments: [
        freelancerAddress,
        amountInOctas,
        1, // TOKEN_MOVE
        jobId,
        1  // MILESTONE_COUNT
      ],
    },
  });
};
```

## Status Codes
```
1 = PENDING (waiting for confirmations)
2 = CLIENT_CONFIRMED (client approved)
3 = BOTH_CONFIRMED (both approved, ready to release)
4 = RELEASED (payment released)
5 = REFUNDED (escrow refunded)
6 = DISPUTED (under arbitration)
```

## Mainnet Deployment Checklist
- [ ] Audit contract with security firm
- [ ] Test all functions on testnet
- [ ] Verify gas costs acceptable
- [ ] Set up monitoring/alerting
- [ ] Deploy to mainnet
- [ ] Update documentation
- [ ] Announce to users

## Troubleshooting

### Transaction Failures
- Check gas limits: `--max-gas 100000`
- Verify account has funds: `aptos account list --profile movement-testnet`
- Check function arguments match expected types

### Account Issues
- Ensure profile is set correctly: `aptos config show-profiles`
- Re-fund from faucet if out of MOVE

## Gas Estimates
- Create Escrow: ~800 gas units
- Confirm Milestone: ~400 gas units
- Release Payment: ~600 gas units
- Refund: ~500 gas units

## Security Considerations
- Private keys should NEVER be committed
- Use environment variables for sensitive data
- Always verify addresses on testnet before mainnet
- Keep contract addresses in configuration files
- Monitor escrow pool for unusual activity

## Support
For issues or questions:
1. Check Movement Network documentation: https://docs.movementnetwork.xyz
2. Review Aptos Move book: https://move-language.github.io/move
3. Open GitHub issue with contract address and transaction hash
