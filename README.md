# Supply Chain Traceability Platform

A decentralized supply chain tracking DApp built on Celo blockchain for farm-to-market product traceability with quality verification and automated payments.

## 🌟 Overview

The **Supply Chain Traceability Platform** enables transparent tracking of products from origin to consumer. Perfect for agricultural products, the platform tracks quality checkpoints, automates payments, and builds stakeholder reputation on-chain.

### Key Features

- 📦 **Product Tracking**: Complete journey from farm to market
- 🔍 **Quality Verification**: Automated quality checks with temperature and humidity monitoring
- 💰 **Automated Payments**: Escrow system with milestone-based releases
- ⭐ **Reputation System**: On-chain reputation scoring (0-1000) for all stakeholders
- 🧊 **Cold Chain Tracking**: Temperature and humidity monitoring at each checkpoint
- 🏷️ **Quality Standards**: Pre-configured standards for Fresh Produce, Dairy, and Grains
- 🛡️ **Dispute Resolution**: Admin-managed dispute resolution system
- 📊 **Multi-Stakeholder**: Support for Producers, Processors, Distributors, Retailers, Consumers, and Quality Inspectors

## 🏗️ Architecture

### Stakeholder Types

1. **Producer (0)**: Farmers, growers - create products
2. **Processor (1)**: Processing facilities - add value to raw products
3. **Distributor (2)**: Logistics and transportation
4. **Retailer (3)**: Retail stores and markets
5. **Consumer (4)**: End consumers
6. **Quality Inspector (5)**: Perform quality checks

### Product Status Flow

```
Created → InTransit → QualityCheck → Approved/Rejected → Delivered
                                   ↓
                               Disputed (if issues arise)
```

### Checkpoint Types

- **Production (0)**: Initial product creation
- **Processing (1)**: Value-added processing
- **Distribution (2)**: Transportation and logistics
- **Retail (3)**: Retail handling
- **Delivery (4)**: Final delivery to consumer
- **Quality Inspection (5)**: Quality checks at any stage

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- Hardhat
- Celo testnet tokens ([Faucet](https://faucet.celo.org/sepolia))
- MetaMask or compatible wallet

### Installation

```bash
# Clone and navigate to project
cd supply-chain-traceability

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your MNEMONIC and CELOSCAN_API_KEY

# Compile contracts
npx hardhat compile

# Run tests (44/46 passing - 95.6%)
npx hardhat test
```

### Deployment

```bash
# Deploy to Celo Sepolia testnet
npm run deploy:sepolia

# Deploy to Celo mainnet (use with caution)
npm run deploy:mainnet

```

## 💡 Usage Examples

### 1. Register as a Stakeholder

```javascript
const { ethers } = require("hardhat");

// Producer registration
await contract.registerStakeholder(
  "Green Valley Farm",           // name
  0,                              // role: Producer
  "Kiambu, Kenya",                // location
  "Organic Certified, GlobalGAP"  // certifications
);

// Quality Inspector registration
await contract.registerStakeholder(
  "Kenya Quality Assurance",
  5,                              // role: QualityInspector
  "Nairobi, Kenya",
  "ISO 17025, KEBS Certified"
);
```

### 2. Create a Product

```javascript
// Calculate expiry date (30 days from now)
const expiryDate = Math.floor(Date.now() / 1000) + (30 * 86400);
const productPrice = ethers.parseEther("10"); // 10 CELO

await contract.createProduct(
  "Organic Avocados",           // name
  "Fresh Produce",              // category
  "Murang'a, Kenya",            // origin
  500,                          // quantity
  "kg",                         // unit
  productPrice,                 // total price
  expiryDate,                   // expiry timestamp
  "ipfs://QmX...123",           // metadata IPFS hash
  { value: productPrice }       // payment
);
```

### 3. Add Checkpoints to Track Product

```javascript
// Add processing checkpoint
await contract.addCheckpoint(
  1,                            // productId
  1,                            // checkpointType: Processing
  "Processing Plant, Nairobi",  // location
  "Avocados sorted and packed", // notes
  "ipfs://QmY...456",           // proof IPFS hash (photos/docs)
  50,                           // temperature (5.0°C)
  900,                          // humidity (90.0%)
);

// Add distribution checkpoint
await contract.addCheckpoint(
  1,                            // productId
  2,                            // checkpointType: Distribution
  "Cold Storage Warehouse",     // location
  "Ready for shipment",         // notes
  "ipfs://QmZ...789",           // proof hash
  40,                           // temperature (4.0°C)
  850                           // humidity (85.0%)
);
```

### 4. Quality Inspection (Inspectors Only)

```javascript
await contract.performQualityCheck(
  1,                                // productId
  "Quality Lab",                    // location
  "Temperature test: PASSED\nVisual inspection: PASSED", // notes
  "ipfs://QmA...111",               // proof hash
  55,                               // temperature (5.5°C)
  880,                              // humidity (88.0%)
  true                              // qualityPassed
);
```

### 5. Create and Release Payments

```javascript
const paymentAmount = ethers.parseEther("3"); // 3 CELO

// Create payment for processor
await contract.createPayment(
  1,                              // productId
  processorAddress,               // payee address
  paymentAmount,                  // amount
  "Processing and packaging fee", // description
  { value: paymentAmount }
);

// Release payment after work completed
await contract.releasePayment(
  1,                              // productId
  0                               // paymentIndex
);

// Or auto-release when product approved
await contract.autoReleasePayment(1);
```

### 6. Dispute Management

```javascript
// Raise dispute
await contract.raiseDispute(
  1,                                    // productId
  "Product damaged during transit"      // reason
);

// Resolve dispute (owner only)
await contract.resolveDispute(
  1,                                    // disputeId
  "Refund approved. Distributor reputation reduced."  // resolution
);
```

## 🧪 Quality Standards

The contract comes with pre-configured quality standards:

### Fresh Produce
- Temperature: 2°C - 8°C
- Humidity: 85% - 95%
- Max Transit Days: 7

### Dairy
- Temperature: 1°C - 4°C
- Humidity: Any
- Max Transit Days: 5

### Grains
- Temperature: 0°C - 25°C
- Humidity: 10% - 14%
- Max Transit Days: 30

Add custom standards:
```javascript
await contract.setQualityStandard(
  "Meat",                       // category
  "Meat Cold Chain",            // standard name
  "Temperature control...",     // description
  -20,                          // min temp (-2°C)
  40,                           // max temp (4°C)
  0,                            // min humidity
  1000,                         // max humidity
  3                             // max transit days
);
```

## 📊 View Functions

```javascript
// Get product details
const product = await contract.products(productId);

// Get all checkpoints for a product
const checkpoints = await contract.getProductCheckpoints(productId);

// Get all payments for a product
const payments = await contract.getProductPayments(productId);

// Get stakeholder profile
const stakeholder = await contract.stakeholders(address);

// Get all products handled by stakeholder
const productIds = await contract.getStakeholderProducts(address);

// Get all stakeholders involved in a product
const stakeholders = await contract.getProductStakeholders(productId);

// Check if address is registered
const isRegistered = await contract.isStakeholder(address);
```

## 🔐 Admin Functions

```javascript
// Set platform fee (owner only, max 10%)
await contract.setPlatformFee(250); // 2.5%

// Withdraw accumulated fees
await contract.withdrawFees();

// Deactivate stakeholder
await contract.deactivateStakeholder(stakeholderAddress);

// Reactivate stakeholder
await contract.reactivateStakeholder(stakeholderAddress);
```

## 📈 Reputation System

The platform includes an automated reputation system (0-1000 scale):

- **Starting Score**: 500 (neutral)
- **Quality Check Pass**: +10 points
- **Quality Check Fail**: -20 points
- **Payment Received**: +5 points
- **Max Score**: 1000 (excellent)
- **Min Score**: 0 (poor)

## 🧪 Test Results

```
✅ 44 out of 46 tests passing (95.6%)

Coverage includes:
- Stakeholder registration and management
- Product creation and tracking
- Checkpoint addition and quality verification
- Quality inspection workflows
- Payment creation and release
- Auto-payment functionality
- Dispute raising and resolution
- Admin functions
- View functions
```

## 📁 Project Structure

```
supply-chain-traceability/
├── contracts/
│   └── SupplyChainTraceability.sol    # Main smart contract (900+ lines)
├── scripts/
│   └── deploy.cjs                      # Deployment script
├── test/
│   └── SupplyChainTraceability.test.cjs # Test suite (46 tests)
├── hardhat.config.js                   # Hardhat configuration
├── package.json                        # Dependencies
├── deployment-celoSepolia.json         # Deployment info
└── README.md                           # This file
```

## 🔗 Integration Example

```javascript
const { ethers } = require("ethers");

// Connect to Celo Sepolia
const provider = new ethers.JsonRpcProvider(
  "https://forno.celo-sepolia.celo-testnet.org"
);

// Contract setup
const contractAddress = "0xD03b7a839C87EA2B76037781a0d16c736DF22893";
const contractABI = [...]; // Get from artifacts
const contract = new ethers.Contract(contractAddress, contractABI, signer);

// Listen to events
contract.on("ProductCreated", (productId, name, producer, price) => {
  console.log(`New product created: ${name} by ${producer}`);
});

contract.on("CheckpointAdded", (productId, checkpointId, type, handler) => {
  console.log(`Checkpoint ${checkpointId} added to product ${productId}`);
});
```

## 🌍 Use Cases

1. **Farm-to-Market Fresh Produce**
   - Track organic vegetables from farm to retail
   - Monitor cold chain compliance
   - Automate farmer payments

2. **Coffee Bean Traceability**
   - Track beans from plantation through roasting to retail
   - Quality checks at each stage
   - Fair trade payment automation

3. **Dairy Supply Chain**
   - Monitor milk from dairy farm to consumer
   - Temperature tracking throughout
   - Quality inspector verification

4. **Grain Export**
   - Track grain from farm to export port
   - Humidity monitoring for quality
   - Payment to farmers, processors, logistics

## 🤝 Contributing

Contributions are welcome! The contract has been extensively tested and deployed. Areas for enhancement:

- Additional quality parameters
- NFT-based product certificates
- Multi-signature approvals
- Oracle integration for real-time data
- Mobile app integration

## 📄 License

MIT License
