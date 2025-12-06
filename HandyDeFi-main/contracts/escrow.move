module Escrow::EscrowContract {
    use std::signer;
    use aptos_framework::coin::{Self, Coin};
    use aptos_framework::aptos_coin::AptosCoin;
    use std::vector;
    use std::table::{Self, Table};

    /// Error codes
    const E_INVALID_AMOUNT: u64 = 1;
    const E_INSUFFICIENT_BALANCE: u64 = 2;
    const E_ESCROW_NOT_FOUND: u64 = 3;
    const E_INVALID_RECIPIENT: u64 = 4;
    const E_NOT_AUTHORIZED: u64 = 5;
    const E_ALREADY_CONFIRMED: u64 = 6;
    const E_INVALID_STATE: u64 = 7;

    /// Escrow status
    const STATUS_PENDING: u8 = 1;
    const STATUS_CLIENT_CONFIRMED: u8 = 2;
    const STATUS_BOTH_CONFIRMED: u8 = 3;
    const STATUS_RELEASED: u8 = 4;
    const STATUS_REFUNDED: u8 = 5;

    /// Escrow entry structure
    struct EscrowEntry has store {
        escrow_id: u64,
        client: address,
        handyman: address,
        amount: u64,
        currency: u8, // 1 = MOVE, 2 = USDC, 3 = WEUSD
        job_id: vector<u8>,
        client_confirmed: bool,
        handyman_confirmed: bool,
        status: u8,
        created_at: u64,
        released_at: u64,
    }

    /// Global escrow store
    struct EscrowStore has key {
        escrows: Table<u64, EscrowEntry>,
        next_escrow_id: u64,
        total_held: u64,
    }

    /// Initialize escrow module (called once)
    public fun init_escrow_store(sender: &signer) {
        let addr = signer::address_of(sender);
        assert!(!exists<EscrowStore>(addr), 1);
        
        move_to(sender, EscrowStore {
            escrows: table::new(),
            next_escrow_id: 1,
            total_held: 0,
        });
    }

    /// Create an escrow entry for a job
    public fun create_escrow(
        client: &signer,
        escrow_store_addr: address,
        handyman: address,
        amount: u64,
        currency: u8,
        job_id: vector<u8>,
    ): u64 acquires EscrowStore {
        assert!(amount > 0, E_INVALID_AMOUNT);
        assert!(handyman != signer::address_of(client), E_INVALID_RECIPIENT);

        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow_id = store.next_escrow_id;
        store.next_escrow_id = escrow_id + 1;

        let entry = EscrowEntry {
            escrow_id,
            client: signer::address_of(client),
            handyman,
            amount,
            currency,
            job_id,
            client_confirmed: false,
            handyman_confirmed: false,
            status: STATUS_PENDING,
            created_at: 0,
            released_at: 0,
        };

        table::add(&mut store.escrows, escrow_id, entry);
        store.total_held = store.total_held + amount;

        escrow_id
    }

    /// Client confirms the completion of work
    public fun client_confirm(
        client: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        assert!(table::contains(&store.escrows, escrow_id), E_ESCROW_NOT_FOUND);

        let entry = table::borrow_mut(&mut store.escrows, escrow_id);
        assert!(entry.client == signer::address_of(client), E_NOT_AUTHORIZED);
        assert!(!entry.client_confirmed, E_ALREADY_CONFIRMED);
        assert!(entry.status == STATUS_PENDING || entry.status == STATUS_CLIENT_CONFIRMED, E_INVALID_STATE);

        entry.client_confirmed = true;

        // If both have confirmed, update status
        if (entry.handyman_confirmed) {
            entry.status = STATUS_BOTH_CONFIRMED;
        } else {
            entry.status = STATUS_CLIENT_CONFIRMED;
        };
    }

    /// Handyman confirms completion
    public fun handyman_confirm(
        handyman: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        assert!(table::contains(&store.escrows, escrow_id), E_ESCROW_NOT_FOUND);

        let entry = table::borrow_mut(&mut store.escrows, escrow_id);
        assert!(entry.handyman == signer::address_of(handyman), E_NOT_AUTHORIZED);
        assert!(!entry.handyman_confirmed, E_ALREADY_CONFIRMED);
        assert!(entry.status == STATUS_PENDING || entry.status == STATUS_CLIENT_CONFIRMED, E_INVALID_STATE);

        entry.handyman_confirmed = true;

        // If both have confirmed, update status
        if (entry.client_confirmed) {
            entry.status = STATUS_BOTH_CONFIRMED;
        } else {
            entry.status = STATUS_CLIENT_CONFIRMED;
        };
    }

    /// Release funds to handyman after both confirm
    public fun release_funds(
        _releaser: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        assert!(table::contains(&store.escrows, escrow_id), E_ESCROW_NOT_FOUND);

        let entry = table::borrow_mut(&mut store.escrows, escrow_id);
        assert!(entry.status == STATUS_BOTH_CONFIRMED, E_INVALID_STATE);
        assert!(entry.client_confirmed && entry.handyman_confirmed, E_INVALID_STATE);

        entry.status = STATUS_RELEASED;
        store.total_held = store.total_held - entry.amount;
    }

    /// Refund to client if not both confirmed after timeout
    public fun refund_to_client(
        client: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        assert!(table::contains(&store.escrows, escrow_id), E_ESCROW_NOT_FOUND);

        let entry = table::borrow_mut(&mut store.escrows, escrow_id);
        assert!(entry.client == signer::address_of(client), E_NOT_AUTHORIZED);
        assert!(entry.status != STATUS_BOTH_CONFIRMED, E_INVALID_STATE);
        assert!(entry.status != STATUS_RELEASED, E_INVALID_STATE);

        entry.status = STATUS_REFUNDED;
        store.total_held = store.total_held - entry.amount;
    }

    /// View function to get escrow details
    public fun get_escrow_status(
        escrow_store_addr: address,
        escrow_id: u64,
    ): (address, address, u64, bool, bool, u8) acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        assert!(table::contains(&store.escrows, escrow_id), E_ESCROW_NOT_FOUND);

        let entry = table::borrow(&store.escrows, escrow_id);
        (entry.client, entry.handyman, entry.amount, entry.client_confirmed, entry.handyman_confirmed, entry.status)
    }

    /// View function to check if both confirmed
    public fun both_confirmed(
        escrow_store_addr: address,
        escrow_id: u64,
    ): bool acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        assert!(table::contains(&store.escrows, escrow_id), E_ESCROW_NOT_FOUND);

        let entry = table::borrow(&store.escrows, escrow_id);
        entry.client_confirmed && entry.handyman_confirmed
    }

    /// View function to get total held amount
    public fun get_total_held(escrow_store_addr: address): u64 acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        store.total_held
    }
}
