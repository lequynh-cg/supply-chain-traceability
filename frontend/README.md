# Supply Chain Traceability Frontend

A comprehensive React-based frontend for interacting with the SupplyChainTraceability smart contract on Celo Sepolia testnet.

## 🌟 Features

### Multi-Stakeholder Support
- **6 Stakeholder Types**: Producer, Processor, Distributor, Retailer, Consumer, Quality Inspector
- Role-based UI with specialized interfaces for each stakeholder type
- Reputation system tracking (0-1000 score)

### Product Management
- Create products with escrow payment
- Track 6 quality categories (Fresh Produce, Dairy, Grains, Meat, Seafood, Other)
- Manage product lifecycle across 7 states (Created → Delivered/Disputed)
- Real-time product listing and filtering

### Checkpoint Tracking
- Add checkpoints at each stage of the supply chain
- IoT integration: Temperature and humidity tracking (0.1° precision)
- 6 checkpoint types: Production, Processing, Distribution, Retail, Delivery, Quality Inspection
- Visual timeline showing product journey

### Quality Control
- Quality Inspector role can perform inspections
- Pass/fail quality checks with temperature/humidity validation
- Quality standards enforcement
- Impact on producer reputation scores

### Payment System
- Create payments with escrow functionality
- Release payments upon completion
- Payment history tracking
- Platform fee: 2%

### Dispute Resolution
- Raise disputes on products
- Track dispute status
- Dispute resolution workflow

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- MetaMask browser extension
- Celo testnet tokens (CELO on Sepolia)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at **http://localhost:3006**

### Build for Production

```bash
npm run build
npm run preview
```

## 🔗 Network Configuration

### Celo Sepolia Testnet
- **Chain ID**: 11142220 (0xAA044C)
- **RPC URL**: https://forno.celo-sepolia.celo-testnet.org
- **Currency**: CELO
- **Explorer**: https://sepolia.celoscan.io

### Contract Address
```
0xD03b7a839C87EA2B76037781a0d16c736DF22893
```

## 📱 User Guide

### 1. Connect Wallet
1. Click "Connect MetaMask" button
2. Approve connection in MetaMask
3. If not on Celo Sepolia, click "Switch to Celo Sepolia"

### 2. Register as Stakeholder
1. Navigate to "Register" tab
2. Fill in your details:
   - Name
   - Select role (Producer, Processor, etc.)
   - Location
   - Certifications (optional)
3. Submit transaction

### 3. Producer Workflow

#### Create Product
1. Go to "Create Product" tab
2. Fill in product details:
   - Name and category
   - Origin location
   - Quantity and unit
   - Price in CELO
   - Expiry days
   - IPFS metadata hash (optional)
3. Submit with payment (covers escrow + platform fee)

#### Add Production Checkpoint
1. View product details
2. Click "Add Checkpoint"
3. Enter:
   - Location
   - Notes
   - Proof hash (optional)
   - Temperature (°C)
   - Humidity (%)
4. Submit transaction

#### Create Payment
1. View product details
2. Scroll to "Create Payment" section
3. Enter payee address, amount, description
4. Submit with payment amount

### 4. Quality Inspector Workflow

#### Perform Quality Check
1. View any product
2. Click "Perform Quality Check"
3. Enter inspection details:
   - Location
   - Notes
   - Proof hash
   - Temperature and humidity readings
   - Select Pass/Fail
4. Submit transaction
   - PASS: Product approved, producer reputation increases
   - FAIL: Product rejected, producer reputation decreases

### 5. Other Stakeholders (Processor, Distributor, Retailer)

#### Add Checkpoint
1. View product details
2. Add checkpoint with role-specific type
3. Include temperature/humidity for cold chain tracking
4. Submit transaction

### 6. Consumer Workflow

#### Confirm Delivery
1. View purchased product
2. Add delivery checkpoint
3. Verify quality indicators
4. Optionally raise dispute if issues found

## 🎨 UI Components

### Dashboard
- Total products count
- Total stakeholders
- Total checkpoints
- Platform fee percentage

### Product Cards
- Product name and status badge
- Category and origin
- Quantity and price
- Expiry date
- "View Details" button

### Checkpoint Timeline
- Visual journey representation
- Chronological checkpoints
- Temperature/humidity indicators
- Pass/fail quality markers
- Stakeholder information

### Role Badges
Color-coded badges for 6 stakeholder types:
- 🟢 Producer (Green)
- 🔵 Processor (Indigo)
- 🟡 Distributor (Amber)
- 🟣 Retailer (Purple)
- 🌺 Consumer (Pink)
- 🔵 Quality Inspector (Blue)

### Status Badges
Product status indicators:
- 🔵 Created
- 🟡 In Transit
- 🟠 Quality Check
- 🟢 Approved
- 🔴 Rejected
- ✅ Delivered
- ⚠️ Disputed

## 🔐 Security Features

- MetaMask wallet integration
- Transaction confirmation dialogs
- Input validation
- Error handling and user feedback
- Network verification

## 📊 Data Tracking

### For Each Product:
- Unique product ID
- Creator address
- Current owner
- Complete checkpoint history
- Quality check results
- Payment records
- Temperature/humidity logs
- All involved stakeholders

### For Each Stakeholder:
- Registration details
- Role and location
- Reputation score (0-1000)
- Products created/involved
- Certifications

## 🛠️ Technical Stack

- **React 18.2.0** - UI framework
- **ethers.js 6.13.0** - Ethereum library for contract interaction
- **Vite 5.4.0** - Build tool and dev server
- **CSS3** - Styling with custom properties and animations

## 📦 Project Structure

```
frontend/
├── src/
│   ├── App.jsx          # Main application component (1500+ lines)
│   ├── App.css          # Complete styling
│   ├── config.js        # Contract ABI and configuration
│   └── main.jsx         # React entry point
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
├── vite.config.js       # Vite configuration
└── README.md           # This file
```

## 🔧 Configuration

Edit `src/config.js` to modify:
- Contract address
- Network configuration
- ABI functions
- Constants (MIN_PAYMENT, PLATFORM_FEE)

## 🐛 Troubleshooting

### MetaMask Not Connecting
- Ensure MetaMask is installed and unlocked
- Check that you're on a supported browser (Chrome, Firefox, Brave)
- Clear browser cache and reload

### Wrong Network
- Click "Switch to Celo Sepolia" button
- Manually add network in MetaMask if needed

### Transaction Failures
- Ensure sufficient CELO balance for gas fees
- Check transaction parameters
- Verify contract state allows the operation

### Temperature/Humidity Issues
- Frontend multiplies values by 10 for precision
- Enter values like: 5.5°C, 65.2%
- Contract stores as integers (55, 652)

## 📈 Future Enhancements

- [ ] IPFS integration for metadata storage
- [ ] QR code generation for products
- [ ] Real-time IoT sensor integration
- [ ] Mobile responsive improvements
- [ ] Multi-language support
- [ ] Analytics dashboard
- [ ] Email/SMS notifications
- [ ] Export reports (PDF/CSV)
- [ ] Batch operations
- [ ] Advanced filtering and search

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please follow these steps:
1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open pull request

## 📞 Support

For issues or questions:
- Open GitHub issue
- Check contract documentation
- Review Celo developer docs

## 🔗 Links

- [Smart Contract](../contracts/SupplyChainTraceability.sol)
- [Deployment Details](../deployment-celoSepolia.json)
- [Celo Documentation](https://docs.celo.org)
- [Celoscan Explorer](https://sepolia.celoscan.io/address/0xD03b7a839C87EA2B76037781a0d16c736DF22893)

---

**Built with ❤️ on Celo Blockchain**
