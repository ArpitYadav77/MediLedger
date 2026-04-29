// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MediLedger
 * @notice Minimal tamper-proof audit layer for pharmaceutical batch tracking.
 *         MongoDB remains the primary database. This contract only stores
 *         immutable proof records that cannot be altered after the fact.
 */
contract MediLedger {
    // ─────────────────────────────────────────────
    //  Enums
    // ─────────────────────────────────────────────

    enum Role {
        None,           // 0 – unregistered
        Manufacturer,   // 1
        Distributor,    // 2
        Retailer,       // 3
        Regulator       // 4
    }

    enum BatchStatus {
        Created,        // 0
        InTransit,      // 1
        Delivered,      // 2
        Verified,       // 3
        Flagged         // 4
    }

    // ─────────────────────────────────────────────
    //  Structs
    // ─────────────────────────────────────────────

    struct Stakeholder {
        address wallet;
        Role    role;
        bool    registered;
    }

    struct Batch {
        string      batchId;
        string      drugName;
        address     manufacturer;
        address     currentOwner;
        uint256     createdAt;
        bool        verified;
        BatchStatus status;
    }

    // ─────────────────────────────────────────────
    //  State
    // ─────────────────────────────────────────────

    address public admin;

    /// wallet → Stakeholder
    mapping(address => Stakeholder) public stakeholders;

    /// batchId (off-chain string) → Batch
    mapping(string => Batch) private batches;

    // ─────────────────────────────────────────────
    //  Events
    // ─────────────────────────────────────────────

    event StakeholderRegistered(address indexed wallet, Role role);
    event BatchCreated(string indexed batchId, string drugName, address indexed manufacturer);
    event BatchTransferred(string indexed batchId, address indexed from, address indexed to);
    event BatchVerified(string indexed batchId, address indexed verifiedBy);

    // ─────────────────────────────────────────────
    //  Modifiers
    // ─────────────────────────────────────────────

    modifier onlyAdmin() {
        require(msg.sender == admin, "MediLedger: caller is not admin");
        _;
    }

    modifier onlyRegistered() {
        require(stakeholders[msg.sender].registered, "MediLedger: caller not registered");
        _;
    }

    modifier onlyBatchOwner(string calldata batchId) {
        require(
            batches[batchId].currentOwner == msg.sender,
            "MediLedger: caller is not the batch owner"
        );
        _;
    }

    modifier batchExists(string calldata batchId) {
        require(
            bytes(batches[batchId].batchId).length > 0,
            "MediLedger: batch does not exist"
        );
        _;
    }

    // ─────────────────────────────────────────────
    //  Constructor
    // ─────────────────────────────────────────────

    constructor() {
        admin = msg.sender;
        // Register deployer as Manufacturer by default so tests work immediately
        stakeholders[msg.sender] = Stakeholder({
            wallet: msg.sender,
            role: Role.Manufacturer,
            registered: true
        });
        emit StakeholderRegistered(msg.sender, Role.Manufacturer);
    }

    // ─────────────────────────────────────────────
    //  External Functions
    // ─────────────────────────────────────────────

    /**
     * @notice Admin registers a wallet address with a supply-chain role.
     * @param user  Ethereum address of the stakeholder.
     * @param role  Role enum value (1 = Manufacturer … 4 = Regulator).
     */
    function registerStakeholder(address user, uint8 role) external onlyAdmin {
        require(user != address(0), "MediLedger: zero address");
        require(role >= 1 && role <= 4, "MediLedger: invalid role");

        stakeholders[user] = Stakeholder({
            wallet: user,
            role: Role(role),
            registered: true
        });

        emit StakeholderRegistered(user, Role(role));
    }

    /**
     * @notice Registered Manufacturer creates an immutable batch proof on-chain.
     * @param batchId  The off-chain batch ID stored in MongoDB (e.g. "BATCH-ABC12345").
     * @param drugName Human-readable drug name for quick chain-side lookup.
     */
    function createBatch(string calldata batchId, string calldata drugName) external onlyRegistered {
        require(bytes(batchId).length > 0, "MediLedger: empty batchId");
        require(bytes(drugName).length > 0, "MediLedger: empty drugName");
        require(bytes(batches[batchId].batchId).length == 0, "MediLedger: batch already exists");

        batches[batchId] = Batch({
            batchId:      batchId,
            drugName:     drugName,
            manufacturer: msg.sender,
            currentOwner: msg.sender,
            createdAt:    block.timestamp,
            verified:     false,
            status:       BatchStatus.Created
        });

        emit BatchCreated(batchId, drugName, msg.sender);
    }

    /**
     * @notice Current batch owner transfers custody to a new registered stakeholder.
     * @param batchId   The off-chain batch ID.
     * @param newOwner  Ethereum address of the receiving stakeholder.
     */
    function transferBatch(string calldata batchId, address newOwner)
        external
        batchExists(batchId)
        onlyBatchOwner(batchId)
    {
        require(stakeholders[newOwner].registered, "MediLedger: new owner not registered");
        require(newOwner != msg.sender, "MediLedger: cannot transfer to self");

        address previous = batches[batchId].currentOwner;
        batches[batchId].currentOwner = newOwner;
        batches[batchId].status = BatchStatus.InTransit;

        emit BatchTransferred(batchId, previous, newOwner);
    }

    /**
     * @notice Mark a batch as verified on-chain (callable by any registered stakeholder).
     * @param batchId  The off-chain batch ID.
     */
    function verifyBatch(string calldata batchId) external onlyRegistered batchExists(batchId) {
        batches[batchId].verified = true;
        batches[batchId].status = BatchStatus.Verified;

        emit BatchVerified(batchId, msg.sender);
    }

    /**
     * @notice Read batch proof from chain. Pure audit view — no gas when called off-chain.
     * @param batchId  The off-chain batch ID.
     * @return batchId_    The stored batch ID string.
     * @return drugName_   Drug name.
     * @return manufacturer_ Address that created the batch.
     * @return currentOwner_ Current custody address.
     * @return createdAt_  Unix timestamp of creation.
     * @return verified_   Whether the batch has been verified on-chain.
     * @return status_     Numeric BatchStatus enum value.
     */
    function getBatch(string calldata batchId)
        external
        view
        batchExists(batchId)
        returns (
            string  memory batchId_,
            string  memory drugName_,
            address        manufacturer_,
            address        currentOwner_,
            uint256        createdAt_,
            bool           verified_,
            uint8          status_
        )
    {
        Batch storage b = batches[batchId];
        return (
            b.batchId,
            b.drugName,
            b.manufacturer,
            b.currentOwner,
            b.createdAt,
            b.verified,
            uint8(b.status)
        );
    }

    // ─────────────────────────────────────────────
    //  View Helpers
    // ─────────────────────────────────────────────

    /// Returns the role of any address (0 = unregistered).
    function getRole(address user) external view returns (uint8) {
        return uint8(stakeholders[user].role);
    }

    /// Returns whether a batch has been verified on-chain.
    function isBatchVerified(string calldata batchId) external view returns (bool) {
        return batches[batchId].verified;
    }
}
