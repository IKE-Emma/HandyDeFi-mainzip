/// Test module for escrow contract
#[test_only]
module all_work::escrow_test {
    use all_work::escrow;
    use std::signer;
    use std::string;
    use aptos_framework::timestamp;

    #[test(admin = @0x1, client = @0x2, freelancer = @0x3)]
    public fun test_create_escrow(admin: &signer, client: &signer, freelancer: &signer) {
        let admin_addr = signer::address_of(admin);
        let client_addr = signer::address_of(client);
        let freelancer_addr = signer::address_of(freelancer);
        
        // Initialize
        escrow::init_escrow(admin);
        
        // Create escrow
        let escrow_id = escrow::create_escrow(
            client,
            admin_addr,
            freelancer_addr,
            100_000_000, // 1 MOVE
            1, // TOKEN_MOVE
            string::utf8(b"job-001"),
            1 // 1 milestone
        );
        
        assert!(escrow_id == 1, 0);
    }

    #[test(admin = @0x1, client = @0x2, freelancer = @0x3)]
    public fun test_dual_confirmation(admin: &signer, client: &signer, freelancer: &signer) {
        let admin_addr = signer::address_of(admin);
        let freelancer_addr = signer::address_of(freelancer);
        
        escrow::init_escrow(admin);
        
        let escrow_id = escrow::create_escrow(
            client,
            admin_addr,
            freelancer_addr,
            100_000_000,
            1,
            string::utf8(b"job-001"),
            1
        );
        
        // Client confirms
        escrow::client_confirm_milestone(client, admin_addr, escrow_id);
        
        // Both confirmed should be false (freelancer hasn't confirmed yet)
        let confirmed = escrow::both_confirmed(admin_addr, escrow_id);
        assert!(!confirmed, 1);
        
        // Freelancer confirms
        escrow::freelancer_confirm_milestone(freelancer, admin_addr, escrow_id);
        
        // Now both should be confirmed
        let confirmed = escrow::both_confirmed(admin_addr, escrow_id);
        assert!(confirmed, 2);
    }

    #[test(admin = @0x1, client = @0x2, freelancer = @0x3)]
    #[expected_failure]
    public fun test_invalid_escrow_id(admin: &signer, client: &signer, _freelancer: &signer) {
        let admin_addr = signer::address_of(admin);
        
        escrow::init_escrow(admin);
        
        // Try to get non-existent escrow
        let _ = escrow::get_escrow_details(admin_addr, 999);
    }

    #[test(admin = @0x1, client = @0x2, freelancer = @0x3)]
    #[expected_failure]
    public fun test_duplicate_confirmation(admin: &signer, client: &signer, freelancer: &signer) {
        let admin_addr = signer::address_of(admin);
        let freelancer_addr = signer::address_of(freelancer);
        
        escrow::init_escrow(admin);
        
        let escrow_id = escrow::create_escrow(
            client,
            admin_addr,
            freelancer_addr,
            100_000_000,
            1,
            string::utf8(b"job-001"),
            1
        );
        
        // Client confirms twice - should fail
        escrow::client_confirm_milestone(client, admin_addr, escrow_id);
        escrow::client_confirm_milestone(client, admin_addr, escrow_id);
    }
}
