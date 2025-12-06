/// Enhanced escrow contract with on-chain milestone tracking and dispute resolution
/// Integrates messaging pattern for immutable audit trail of job progress
module all_work::escrow_milestones {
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
    const E_INVALID_MILESTONE: u64 = 7;
    const E_MILESTONE_NOT_FOUND: u64 = 8;
    const E_DISPUTED: u64 = 9;

    // ===== Status Constants =====
    const STATUS_PENDING: u8 = 1;
    const STATUS_CLIENT_CONFIRMED: u8 = 2;
    const STATUS_BOTH_CONFIRMED: u8 = 3;
    const STATUS_RELEASED: u8 = 4;
    const STATUS_REFUNDED: u8 = 5;
    const STATUS_DISPUTED: u8 = 6;

    // ===== Milestone Status =====
    const MILESTONE_NOT_STARTED: u8 = 0;
    const MILESTONE_IN_PROGRESS: u8 = 1;
    const MILESTONE_SUBMITTED: u8 = 2;
    const MILESTONE_APPROVED: u8 = 3;
    const MILESTONE_REJECTED: u8 = 4;

    // ===== Structs =====

    /// Milestone with on-chain proof
    #[resource_group_member(group = "aptos_framework::object::ObjectGroup")]
    struct Milestone has store {
        milestone_id: u64,
        title: String,
        description: String,
        amount: u64,
        status: u8,
        submitted_by: address,
        submitted_at: u64,
        approved_at: u64,
    }

    /// Dispute evidence record
    #[resource_group_member(group = "aptos_framework::object::ObjectGroup")]
    struct DisputeRecord has store {
        dispute_id: u64,
        from_party: address,
        message: String,
        evidence_hash: vector<u8>,
        timestamp: u64,
    }

    /// Enhanced escrow with milestone tracking
    #[resource_group_member(group = "aptos_framework::object::ObjectGroup")]
    struct EnhancedEscrow has store {
        escrow_id: u64,
        job_id: String,
        client: address,
        freelancer: address,
        amount: u64,
        status: u8,
        created_at: u64,
        milestones: vector<Milestone>,
        disputes: vector<DisputeRecord>,
        total_released: u64,
    }

    /// Global store
    #[resource_group_member(group = "aptos_framework::object::ObjectGroup")]
    struct EscrowStore has key {
        escrows: vector<EnhancedEscrow>,
        next_escrow_id: u64,
        total_held: u64,
    }

    // ===== Events =====

    #[event]
    struct EscrowCreatedEvent has drop, store {
        escrow_id: u64,
        job_id: String,
        client: address,
        freelancer: address,
        amount: u64,
        milestone_count: u64,
        timestamp: u64,
    }

    #[event]
    struct MilestoneSubmittedEvent has drop, store {
        escrow_id: u64,
        milestone_id: u64,
        title: String,
        submitted_by: address,
        timestamp: u64,
    }

    #[event]
    struct MilestoneApprovedEvent has drop, store {
        escrow_id: u64,
        milestone_id: u64,
        amount_released: u64,
        approved_by: address,
        timestamp: u64,
    }

    #[event]
    struct MilestoneRejectedEvent has drop, store {
        escrow_id: u64,
        milestone_id: u64,
        reason: String,
        rejected_by: address,
        timestamp: u64,
    }

    #[event]
    struct DisputeFiledEvent has drop, store {
        escrow_id: u64,
        dispute_id: u64,
        from_party: address,
        message: String,
        timestamp: u64,
    }

    #[event]
    struct DisputeResolvedEvent has drop, store {
        escrow_id: u64,
        resolved_by: address,
        resolution: String,
        timestamp: u64,
    }

    // ===== Public Functions =====

    /// Initialize escrow store
    public fun init_escrow(admin: &signer) {
        let addr = signer::address_of(admin);
        let store = EscrowStore {
            escrows: vector::empty(),
            next_escrow_id: 1,
            total_held: 0,
        };
        move_to(admin, store);
    }

    /// Create escrow with milestones
    public fun create_escrow_with_milestones(
        client: &signer,
        escrow_store_addr: address,
        freelancer: address,
        amount: u64,
        job_id: String,
        milestone_titles: vector<String>,
    ): u64 acquires EscrowStore {
        assert!(amount > 0, E_INVALID_AMOUNT);
        assert!(freelancer != signer::address_of(client), E_INVALID_RECIPIENT);
        assert!(vector::length(&milestone_titles) > 0, E_INVALID_MILESTONE);

        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow_id = store.next_escrow_id;
        store.next_escrow_id = escrow_id + 1;

        let milestone_count = vector::length(&milestone_titles);
        let amount_per_milestone = amount / (milestone_count as u64);
        let milestones = vector::empty();

        let i = 0;
        while (i < milestone_count) {
            let title = *vector::borrow(&milestone_titles, i);
            vector::push_back(&mut milestones, Milestone {
                milestone_id: (i as u64),
                title,
                description: string::utf8(b""),
                amount: amount_per_milestone,
                status: MILESTONE_NOT_STARTED,
                submitted_by: @0x0,
                submitted_at: 0,
                approved_at: 0,
            });
            i = i + 1;
        };

        let escrow = EnhancedEscrow {
            escrow_id,
            job_id: job_id,
            client: signer::address_of(client),
            freelancer,
            amount,
            status: STATUS_PENDING,
            created_at: timestamp::now_seconds(),
            milestones,
            disputes: vector::empty(),
            total_released: 0,
        };

        store.total_held = store.total_held + amount;
        vector::push_back(&mut store.escrows, escrow);

        event::emit(EscrowCreatedEvent {
            escrow_id,
            job_id,
            client: signer::address_of(client),
            freelancer,
            amount,
            milestone_count: (milestone_count as u64),
            timestamp: timestamp::now_seconds(),
        });

        escrow_id
    }

    /// Freelancer submits milestone completion
    public fun submit_milestone(
        freelancer: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
        milestone_id: u64,
        completion_message: String,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(escrow.freelancer == signer::address_of(freelancer), E_NOT_AUTHORIZED);
        assert!(milestone_id < vector::length(&escrow.milestones), E_MILESTONE_NOT_FOUND);
        assert!(escrow.status != STATUS_DISPUTED, E_DISPUTED);

        let milestone = vector::borrow_mut(&mut escrow.milestones, milestone_id);
        milestone.status = MILESTONE_SUBMITTED;
        milestone.submitted_by = signer::address_of(freelancer);
        milestone.submitted_at = timestamp::now_seconds();

        event::emit(MilestoneSubmittedEvent {
            escrow_id,
            milestone_id,
            title: milestone.title,
            submitted_by: signer::address_of(freelancer),
            timestamp: timestamp::now_seconds(),
        });
    }

    /// Client approves milestone completion
    public fun approve_milestone(
        client: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
        milestone_id: u64,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(escrow.client == signer::address_of(client), E_NOT_AUTHORIZED);
        assert!(milestone_id < vector::length(&escrow.milestones), E_MILESTONE_NOT_FOUND);

        let milestone = vector::borrow_mut(&mut escrow.milestones, milestone_id);
        assert!(milestone.status == MILESTONE_SUBMITTED, E_INVALID_STATE);
        
        milestone.status = MILESTONE_APPROVED;
        milestone.approved_at = timestamp::now_seconds();
        escrow.total_released = escrow.total_released + milestone.amount;

        // Check if all milestones approved
        let all_approved = check_all_milestones_approved(&escrow.milestones);
        if (all_approved && escrow.total_released >= escrow.amount) {
            escrow.status = STATUS_RELEASED;
            store.total_held = store.total_held - escrow.amount;
        };

        event::emit(MilestoneApprovedEvent {
            escrow_id,
            milestone_id,
            amount_released: milestone.amount,
            approved_by: signer::address_of(client),
            timestamp: timestamp::now_seconds(),
        });
    }

    /// Client rejects milestone with reason
    public fun reject_milestone(
        client: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
        milestone_id: u64,
        reason: String,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(escrow.client == signer::address_of(client), E_NOT_AUTHORIZED);
        assert!(milestone_id < vector::length(&escrow.milestones), E_MILESTONE_NOT_FOUND);

        let milestone = vector::borrow_mut(&mut escrow.milestones, milestone_id);
        milestone.status = MILESTONE_REJECTED;

        event::emit(MilestoneRejectedEvent {
            escrow_id,
            milestone_id,
            reason,
            rejected_by: signer::address_of(client),
            timestamp: timestamp::now_seconds(),
        });
    }

    /// File dispute with evidence
    public fun file_dispute(
        party: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
        message: String,
        evidence_hash: vector<u8>,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow_mut(&mut store.escrows, escrow_id);
        
        let party_addr = signer::address_of(party);
        assert!(party_addr == escrow.client || party_addr == escrow.freelancer, E_NOT_AUTHORIZED);

        let dispute = DisputeRecord {
            dispute_id: vector::length(&escrow.disputes),
            from_party: party_addr,
            message: message,
            evidence_hash,
            timestamp: timestamp::now_seconds(),
        };

        vector::push_back(&mut escrow.disputes, dispute);
        escrow.status = STATUS_DISPUTED;

        event::emit(DisputeFiledEvent {
            escrow_id,
            dispute_id: dispute.dispute_id,
            from_party: party_addr,
            message,
            timestamp: timestamp::now_seconds(),
        });
    }

    /// Admin resolves dispute
    public fun resolve_dispute(
        admin: &signer,
        escrow_store_addr: address,
        escrow_id: u64,
        resolution: String,
        release_to_freelancer: bool,
    ) acquires EscrowStore {
        let store = borrow_global_mut<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow_mut(&mut store.escrows, escrow_id);
        
        assert!(escrow.status == STATUS_DISPUTED, E_INVALID_STATE);

        if (release_to_freelancer) {
            escrow.status = STATUS_RELEASED;
            escrow.total_released = escrow.amount;
        } else {
            escrow.status = STATUS_REFUNDED;
        };

        store.total_held = store.total_held - escrow.amount;

        event::emit(DisputeResolvedEvent {
            escrow_id,
            resolved_by: signer::address_of(admin),
            resolution,
            timestamp: timestamp::now_seconds(),
        });
    }

    // ===== View Functions =====

    public fun get_milestone_status(
        escrow_store_addr: address,
        escrow_id: u64,
        milestone_id: u64,
    ): (String, u8, u64) acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow(&store.escrows, escrow_id);
        assert!(milestone_id < vector::length(&escrow.milestones), E_MILESTONE_NOT_FOUND);

        let milestone = vector::borrow(&escrow.milestones, milestone_id);
        (milestone.title, milestone.status, milestone.amount)
    }

    public fun get_dispute_count(
        escrow_store_addr: address,
        escrow_id: u64,
    ): u64 acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow(&store.escrows, escrow_id);
        vector::length(&escrow.disputes)
    }

    public fun get_escrow_status(
        escrow_store_addr: address,
        escrow_id: u64,
    ): (address, address, u64, u8, u64) acquires EscrowStore {
        let store = borrow_global<EscrowStore>(escrow_store_addr);
        let escrow = find_escrow(&store.escrows, escrow_id);
        (escrow.client, escrow.freelancer, escrow.amount, escrow.status, escrow.total_released)
    }

    // ===== Helper Functions =====

    fun find_escrow(escrows: &vector<EnhancedEscrow>, escrow_id: u64): &EnhancedEscrow {
        let i = 0;
        let len = vector::length(escrows);
        while (i < len) {
            let escrow = vector::borrow(escrows, i);
            if (escrow.escrow_id == escrow_id) {
                return escrow;
            };
            i = i + 1;
        };
        abort E_ESCROW_NOT_FOUND
    }

    fun find_escrow_mut(escrows: &mut vector<EnhancedEscrow>, escrow_id: u64): &mut EnhancedEscrow {
        let i = 0;
        let len = vector::length(escrows);
        while (i < len) {
            let escrow = vector::borrow_mut(escrows, i);
            if (escrow.escrow_id == escrow_id) {
                return escrow;
            };
            i = i + 1;
        };
        abort E_ESCROW_NOT_FOUND
    }

    fun check_all_milestones_approved(milestones: &vector<Milestone>): bool {
        let i = 0;
        let len = vector::length(milestones);
        while (i < len) {
            let milestone = vector::borrow(milestones, i);
            if (milestone.status != MILESTONE_APPROVED) {
                return false
            };
            i = i + 1;
        };
        true
    }
}
