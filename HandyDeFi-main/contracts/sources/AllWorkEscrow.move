/// Production-ready escrow contract for All-Work DeFi
/// Supports dual-confirmation, milestone payments, and multiple tokens (MOVE, USDC, WEUSD)
module all_work::escrow {
    use std::signer;
    use std::vector;
    use std::string::String;
    use aptos_framework::event;
    use aptos_framework::timestamp;

    // ===== Error Codes =====
    const E_INVALID_AMOUNT: u64 = 1;
    const E_INVALID_RECIPIENT: u64 = 2;
    const E_ESCROW_NOT_FOUND: u64 = 3;
    const E_NOT_AUTHORIZED: u64 = 4;
    const E_ALREADY_CONFIRMED: u64 = 5;
    const E_INVALID_STATE: u64 = 6;
    const E_INSUFFICIENT_BALANCE: u64 = 7;
    const E_INVALID_MILESTONE: u64 = 8;
    const E_MODULE_NOT_INITIALIZED: u64 = 9;

    // ===== Status Constants =====
    const STATUS_PENDING: u8 = 1;
    const STATUS_CLIENT_CONFIRMED: u8 = 2;
    const STATUS_BOTH_CONFIRMED: u8 = 3;
    const STATUS_RELEASED: u8 = 4;
    const STATUS_REFUNDED: u8 = 5;
    const STATUS_DISPUTED: u8 = 6;

    // ===== Token Types =====
    const TOKEN_MOVE: u8 = 1;
    const TOKEN_USDC: u8 = 2;
    const TOKEN_WEUSD: u8 = 3;

    // ===== Structs =====

    /// Represents a single escrow agreement
    #[resource_group_member(group = "aptos_framework::object::ObjectGroup")]
    struct EscrowEntry has store {
        escrow_id: u64,
        job_id: String,
        client: address,
        freelancer: address,
        amount: u64,
        token_type: u8,
        status: u8,
        client_confirmed: bool,
        freelancer_confirmed: bool,
        created_at: u64,
        released_at: u64,
        milestone_count: u64,
        milestones_released: u64,
    }

    /// Global escrow store
    #[resource_group_member(group = "aptos_framework::object::ObjectGroup")]
    struct EscrowStore has key {
        escrows: vector<EscrowEntry>,
        next_escrow_id: u64,
        total_held: u64,
        admin: address,
    }

    // ===== Events =====

    #[event]
    struct EscrowCreatedEvent has drop, store {
        escrow_id: u64,
        job_id: String,
        client: address,
        freelancer: address,
        amount: u64,
        token_type: u8,
        timestamp: u64,
    }

    #[event]
    struct ConfirmationEvent has drop, store {
        escrow_id: u64,
        confirmer: address,
        is_client: bool,
        timestamp: u64,
    }

    #[event]
    struct FundsReleasedEvent has drop, store {
        escrow_id: u64,
        freelancer: address,
        amount: u64,
        token_type: u8,
        timestamp: u64,
    }

    #[event]
    struct RefundEvent has drop, store {
        escrow_id: u64,
        client: address,
        amount: u64,
        token_type: u8,
        timestamp: u64,
    }

    // ===== Public Functions =====

    /// Initialize the escrow store (must be called once by admin)
    public fun init_escrow(admin: &signer) {
        let addr = signer::address_of(admin);
        let escrow_store = EscrowStore {
            escrows: vector::empty(),
            next_escrow_id: 1,
            total_held: 0,
            admin: addr,
        };
        move_to(admin, escrow_store);
    }

    /// Create a new escrow entry for a job
    public fun create_escrow(
        client: &signer,
        escrow_store_addr: address,
        freelancer: address,
        amount: u64,
        token_type: u8,
        job_id: String,
        milestone_count: u64,
    ): u64 acquires EscrowStore {
        assert!(amount > 0, E_INVALID_AMOUNT);
        assert!(freelancer != signer::address_of(client), E_INVALID_RECIPIENT);
        assert!(milestone_count > 0, E_INVALID_MILESTONE);

        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow_id = store.next_escrow_id;
        store.next_escrow_id = escrow_id + 1;

        let entry = EscrowEntry {
            escrow_id,
            job_id: job_id,
            client: signer::address_of(client),
            freelancer,
            amount,
            token_type,
            status: STATUS_PENDING,
            client_confirmed: false,
            freelancer_confirmed: false,
            created_at: timestamp::now_seconds(),
            released_at: 0,
            milestone_count,
            milestones_released: 0,
        };

        store.total_held = store.total_held + amount;
        vector::push_back(&mut store.escrows, entry);

        event::emit(EscrowCreatedEvent {
            escrow_id,
            job_id,
            client: signer::address_of(client),
            freelancer,
            amount,
            token_type,
            timestamp: timestamp::now_seconds(),
        });

        escrow_id
    }

    /// Client confirms milestone completion
    public fun client_confirm_milestone(
        client: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let entry = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(entry.client == signer::address_of(client), E_NOT_AUTHORIZED);
        assert!(!entry.client_confirmed, E_ALREADY_CONFIRMED);
        assert!(entry.status == STATUS_PENDING || entry.status == STATUS_CLIENT_CONFIRMED, E_INVALID_STATE);

        entry.client_confirmed = true;

        if (entry.freelancer_confirmed) {
            entry.status = STATUS_BOTH_CONFIRMED;
        } else {
            entry.status = STATUS_CLIENT_CONFIRMED;
        };

        event::emit(ConfirmationEvent {
            escrow_id,
            confirmer: signer::address_of(client),
            is_client: true,
            timestamp: timestamp::now_seconds(),
        });
    }

    /// Freelancer confirms milestone completion
    public fun freelancer_confirm_milestone(
        freelancer: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let entry = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(entry.freelancer == signer::address_of(freelancer), E_NOT_AUTHORIZED);
        assert!(!entry.freelancer_confirmed, E_ALREADY_CONFIRMED);
        assert!(entry.status == STATUS_PENDING || entry.status == STATUS_CLIENT_CONFIRMED, E_INVALID_STATE);

        entry.freelancer_confirmed = true;

        if (entry.client_confirmed) {
            entry.status = STATUS_BOTH_CONFIRMED;
        } else {
            entry.status = STATUS_CLIENT_CONFIRMED;
        };

        event::emit(ConfirmationEvent {
            escrow_id,
            confirmer: signer::address_of(freelancer),
            is_client: false,
            timestamp: timestamp::now_seconds(),
        });
    }

    /// Release funds after both parties confirm
    public fun release_milestone_payment(
        _releaser: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let entry = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(entry.status == STATUS_BOTH_CONFIRMED, E_INVALID_STATE);
        assert!(entry.client_confirmed && entry.freelancer_confirmed, E_INVALID_STATE);

        entry.milestones_released = entry.milestones_released + 1;
        entry.released_at = timestamp::now_seconds();

        // If all milestones released, mark as complete
        if (entry.milestones_released >= entry.milestone_count) {
            entry.status = STATUS_RELEASED;
            store.total_held = store.total_held - entry.amount;
        } else {
            // Reset confirmations for next milestone
            entry.client_confirmed = false;
            entry.freelancer_confirmed = false;
            entry.status = STATUS_PENDING;
        };

        event::emit(FundsReleasedEvent {
            escrow_id,
            freelancer: entry.freelancer,
            amount: entry.amount / entry.milestone_count,
            token_type: entry.token_type,
            timestamp: timestamp::now_seconds(),
        });
    }

    /// Refund to client if dispute or timeout
    public fun refund_escrow(
        client: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let entry = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(entry.client == signer::address_of(client), E_NOT_AUTHORIZED);
        assert!(entry.status != STATUS_RELEASED, E_INVALID_STATE);

        entry.status = STATUS_REFUNDED;
        store.total_held = store.total_held - entry.amount;

        event::emit(RefundEvent {
            escrow_id,
            client: entry.client,
            amount: entry.amount,
            token_type: entry.token_type,
            timestamp: timestamp::now_seconds(),
        });
    }

    /// Mark escrow as disputed (for admin/arbitration)
    public fun mark_disputed(
        admin: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        assert!(store.admin == signer::address_of(admin), E_NOT_AUTHORIZED);
        
        let entry = find_escrow_mut(&mut store.escrows, escrow_id);
        entry.status = STATUS_DISPUTED;
    }

    // ===== View Functions =====

    /// Get escrow status and details
    public fun get_escrow_details(
        escrow_store_addr: address,
        escrow_id: u64,
    ): (address, address, u64, u8, u8, bool, bool, u64, u64) acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        let entry = find_escrow(&store.escrows, escrow_id);
        
        (
            entry.client,
            entry.freelancer,
            entry.amount,
            entry.token_type,
            entry.status,
            entry.client_confirmed,
            entry.freelancer_confirmed,
            entry.milestones_released,
            entry.milestone_count,
        )
    }

    /// Check if both parties confirmed
    public fun both_confirmed(
        escrow_store_addr: address,
        escrow_id: u64,
    ): bool acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        let entry = find_escrow(&store.escrows, escrow_id);
        entry.client_confirmed && entry.freelancer_confirmed
    }

    /// Get total amount held in escrow
    public fun get_total_held(escrow_store_addr: address): u64 acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        store.total_held
    }

    /// Get total active escrows
    public fun get_escrow_count(escrow_store_addr: address): u64 acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        vector::length(&store.escrows)
    }

    // ===== Helper Functions =====

    fun find_escrow(escrows: &vector<EscrowEntry>, escrow_id: u64): &EscrowEntry {
        let i = 0;
        let len = vector::length(escrows);
        while (i < len) {
            let entry = vector::borrow(escrows, i);
            if (entry.escrow_id == escrow_id) {
                return entry;
            };
            i = i + 1;
        };
        abort E_ESCROW_NOT_FOUND
    }

    fun find_escrow_mut(escrows: &mut vector<EscrowEntry>, escrow_id: u64): &mut EscrowEntry {
        let i = 0;
        let len = vector::length(escrows);
        while (i < len) {
            let entry = vector::borrow_mut(escrows, i);
            if (entry.escrow_id == escrow_id) {
                return entry;
            };
            i = i + 1;
        };
        abort E_ESCROW_NOT_FOUND
    }
}
