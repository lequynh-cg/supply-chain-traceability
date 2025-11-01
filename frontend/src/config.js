// Supply Chain Traceability Contract Configuration
export const CONTRACT_ADDRESS = "0xD03b7a839C87EA2B76037781a0d16c736DF22893";

// Celo Sepolia Testnet configuration
export const CELO_SEPOLIA_CONFIG = {
  chainId: "0xAA044C", // 11142220 in hex
  chainName: "Celo Sepolia Testnet",
  nativeCurrency: {
    name: "CELO",
    symbol: "CELO",
    decimals: 18
  },
  rpcUrls: ["https://forno.celo-sepolia.celo-testnet.org"],
  blockExplorerUrls: ["https://sepolia.celoscan.io"]
};

// Contract ABI - All essential functions
export const CONTRACT_ABI = [
  // Write functions - Stakeholder Management
  "function registerStakeholder(string name, uint8 role, string location, string certifications) external",
  "function updateStakeholder(string name, string location, string certifications) external",
  
  // Write functions - Product Management
  "function createProduct(string name, string category, string origin, uint256 quantity, string unit, uint256 totalPrice, uint256 expiryDate, string metadata) external payable",
  
  // Write functions - Checkpoint Management
  "function addCheckpoint(uint256 productId, uint8 checkpointType, string location, string notes, string proofHash, uint256 temperature, uint256 humidity) external",
  "function performQualityCheck(uint256 productId, string location, string notes, string proofHash, uint256 temperature, uint256 humidity, bool passed) external",
  
  // Write functions - Payment Management
  "function createPayment(uint256 productId, address payee, uint256 amount, string description) external payable",
  "function releasePayment(uint256 productId, uint256 paymentIndex) external",
  "function autoReleasePayment(uint256 productId) external",
  
  // Write functions - Dispute Management
  "function raiseDispute(uint256 productId, string reason) external",
  "function resolveDispute(uint256 disputeId, string resolution) external",
  
  // Read functions - Stakeholder Info
  "function stakeholders(address) external view returns (address stakeholderAddress, string name, uint8 role, string location, string certifications, uint256 productsHandled, uint256 totalEarned, uint256 reputationScore, bool isActive, uint256 registeredAt)",
  "function isStakeholder(address) external view returns (bool)",
  "function totalStakeholders() external view returns (uint256)",
  "function getStakeholderProducts(address stakeholder) external view returns (uint256[] memory)",
  
  // Read functions - Product Info
  "function products(uint256) external view returns (uint256 productId, string name, string category, string origin, address producer, uint256 quantity, string unit, uint256 totalPrice, uint8 status, uint256 createdAt, uint256 expiryDate, bool hasDispute, string metadata)",
  "function totalProducts() external view returns (uint256)",
  "function getProductCheckpoints(uint256 productId) external view returns (tuple(uint256 checkpointId, uint256 productId, uint8 checkpointType, address handler, string location, uint256 timestamp, string notes, string proofHash, uint256 temperature, uint256 humidity, bool qualityPassed)[] memory)",
  "function getProductPayments(uint256 productId) external view returns (tuple(uint256 paymentId, uint256 productId, address payer, address payee, uint256 amount, string description, bool isReleased, uint256 releasedAt, uint256 createdAt)[] memory)",
  "function getProductStakeholders(uint256 productId) external view returns (address[] memory)",
  
  // Read functions - Quality Standards
  "function qualityStandards(string category) external view returns (string standardName, string description, uint256 minTemperature, uint256 maxTemperature, uint256 minHumidity, uint256 maxHumidity, uint256 maxTransitDays, bool isActive)",
  
  // Read functions - Dispute Info
  "function disputes(uint256) external view returns (uint256 disputeId, uint256 productId, address initiator, string reason, bool isResolved, address resolver, string resolution, uint256 createdAt, uint256 resolvedAt)",
  "function totalDisputes() external view returns (uint256)",
  
  // Read functions - Admin
  "function platformFeePercent() external view returns (uint256)",
  "function accumulatedFees() external view returns (uint256)",
  "function totalCheckpoints() external view returns (uint256)",
  "function totalPayments() external view returns (uint256)",
  "function owner() external view returns (address)",
  
  // Write functions - Admin
  "function setPlatformFee(uint256 newFeePercent) external",
  "function withdrawFees() external",
  "function deactivateStakeholder(address stakeholder) external",
  "function reactivateStakeholder(address stakeholder) external",
  "function setQualityStandard(string category, string standardName, string description, uint256 minTemp, uint256 maxTemp, uint256 minHumidity, uint256 maxHumidity, uint256 maxTransitDays) external",
  
  // Events
  "event StakeholderRegistered(address indexed stakeholder, string name, uint8 role)",
  "event ProductCreated(uint256 indexed productId, string name, address indexed producer, uint256 price)",
  "event CheckpointAdded(uint256 indexed productId, uint256 checkpointId, uint8 checkpointType, address indexed handler)",
  "event ProductStatusUpdated(uint256 indexed productId, uint8 oldStatus, uint8 newStatus)",
  "event PaymentCreated(uint256 indexed paymentId, uint256 indexed productId, address indexed payee, uint256 amount)",
  "event PaymentReleased(uint256 indexed paymentId, address indexed payee, uint256 amount)",
  "event QualityStandardSet(string indexed category, string standardName)",
  "event DisputeRaised(uint256 indexed disputeId, uint256 indexed productId, address indexed initiator)",
  "event DisputeResolved(uint256 indexed disputeId, address indexed resolver)",
  "event ReputationUpdated(address indexed stakeholder, uint256 newScore)"
];

// Stakeholder Types
export const STAKEHOLDER_TYPES = {
  0: "Producer",
  1: "Processor",
  2: "Distributor",
  3: "Retailer",
  4: "Consumer",
  5: "Quality Inspector",
  Producer: 0,
  Processor: 1,
  Distributor: 2,
  Retailer: 3,
  Consumer: 4,
  QualityInspector: 5
};

// Product Status
export const PRODUCT_STATUS = {
  0: "Created",
  1: "In Transit",
  2: "Quality Check",
  3: "Approved",
  4: "Rejected",
  5: "Delivered",
  6: "Disputed",
  Created: 0,
  InTransit: 1,
  QualityCheck: 2,
  Approved: 3,
  Rejected: 4,
  Delivered: 5,
  Disputed: 6
};

// Checkpoint Types
export const CHECKPOINT_TYPES = {
  0: "Production",
  1: "Processing",
  2: "Distribution",
  3: "Retail",
  4: "Delivery",
  5: "Quality Inspection",
  Production: 0,
  Processing: 1,
  Distribution: 2,
  Retail: 3,
  Delivery: 4,
  QualityInspection: 5
};

// Quality Categories
export const QUALITY_CATEGORIES = [
  "Fresh Produce",
  "Dairy",
  "Grains",
  "Meat",
  "Seafood",
  "Other"
];

// Constants
export const MIN_PAYMENT = "0.01"; // Minimum 0.01 CELO
export const PLATFORM_FEE = 2; // 2%
