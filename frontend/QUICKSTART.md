# Quick Start Guide - Supply Chain Traceability Frontend

## 🚀 Getting Started (5 Minutes)

### Step 1: Open Application
✅ **Already running at**: http://localhost:3006

### Step 2: Connect MetaMask

1. **Click "Connect MetaMask"** button in the header
2. MetaMask popup will appear
3. **Select account** with Celo testnet tokens
4. Click **"Connect"**
5. Your address will appear in the header

### Step 3: Switch to Celo Sepolia

If you see "Wrong Network" warning:
1. Click **"Switch to Celo Sepolia"** button
2. MetaMask will prompt to add/switch network
3. Click **"Approve"** and **"Switch Network"**

**Network Details:**
- Chain ID: 11142220
- RPC: https://forno.celo-sepolia.celo-testnet.org
- Currency: CELO

### Step 4: Get Test Tokens (if needed)

If you need CELO tokens:
1. Visit: https://faucet.celo.org/alfajores
2. Enter your address
3. Complete captcha
4. Receive test CELO

---

## 👥 6 Stakeholder Workflows

### 🟢 Workflow 1: Producer (Create Product)

**Goal**: Create a new product and add to supply chain

1. **Register as Producer**:
   - Click "Register" tab
   - Fill in:
     - Name: "Green Valley Farms"
     - Role: Select "Producer"
     - Location: "California, USA"
     - Certifications: "Organic certified"
   - Click "Register"
   - Confirm in MetaMask

2. **Create Product**:
   - Click "Create Product" tab
   - Fill in:
     - Name: "Organic Tomatoes"
     - Category: "Fresh Produce"
     - Origin: "California"
     - Quantity: 500
     - Unit: "kg"
     - Price: 0.1 (CELO)
     - Expiry Days: 7
     - Metadata Hash: (optional IPFS hash)
   - Click "Create Product"
   - Confirm transaction (will send ~0.102 CELO)
   - Wait for confirmation

3. **View Product**:
   - Go to "My Products" tab
   - See your product listed
   - Click "View Details"

4. **Add Production Checkpoint**:
   - In product details, scroll to "Add Checkpoint"
   - Fill in:
     - Location: "Farm Warehouse"
     - Notes: "Freshly harvested, sorted and packed"
     - Proof Hash: (optional)
     - Temperature: 5.5 (°C)
     - Humidity: 85.0 (%)
   - Click "Add Checkpoint"
   - Confirm transaction

---

### 🔵 Workflow 2: Quality Inspector (Verify Product)

**Goal**: Perform quality inspection on product

1. **Register as Quality Inspector**:
   - **Switch to a DIFFERENT MetaMask account**
   - Click "Register" tab
   - Fill in:
     - Name: "FDA Quality Control"
     - Role: Select "Quality Inspector"
     - Location: "San Francisco"
     - Certifications: "FDA certified"
   - Click "Register"

2. **Find Product to Inspect**:
   - Go to "All Products" tab
   - Find the tomatoes product
   - Click "View Details"

3. **Perform Quality Check**:
   - Scroll to "Perform Quality Check" section
   - Fill in:
     - Location: "Quality Control Lab"
     - Notes: "Tested for pesticides, freshness verified"
     - Proof Hash: (optional)
     - Temperature: 5.0
     - Humidity: 85.5
     - **Passed**: ✅ Check (or uncheck for fail)
   - Click "Perform Quality Check"
   - Confirm transaction

4. **Verify Impact**:
   - Product status changes to "Approved" (if passed)
   - Producer reputation increases (if passed)
   - New checkpoint appears in timeline

---

### 🟡 Workflow 3: Distributor (Add Distribution)

**Goal**: Track product during distribution

1. **Register as Distributor**:
   - Switch to another account
   - Register with role "Distributor"

2. **Add Distribution Checkpoint**:
   - View product
   - Add checkpoint with type "Distribution"
   - Include cold chain temperature data
   - Submit transaction

---

### 🟣 Workflow 4: Retailer (Receive at Store)

**Goal**: Log product arrival at retail location

1. **Register as Retailer**
2. **Add Retail Checkpoint**:
   - Location: "SuperMart Store #42"
   - Temperature and humidity readings
   - Notes about storage conditions

---

### 🌺 Workflow 5: Consumer (Delivery Confirmation)

**Goal**: Confirm product delivery and quality

1. **Register as Consumer**
2. **Add Delivery Checkpoint**
3. **Optional**: Raise dispute if issues found

---

### 💰 Workflow 6: Payment Management (Producer)

**Goal**: Pay stakeholders in the supply chain

1. **Switch back to Producer account**
2. **View Product Details**
3. **Create Payment**:
   - Scroll to "Create Payment"
   - Enter:
     - Payee Address: (processor/distributor address)
     - Amount: 0.05 CELO
     - Description: "Payment for processing services"
   - Click "Create Payment"
   - Confirm transaction with payment amount

4. **Release Payment**:
   - After service completed
   - Click "Release Payment" button
   - Confirm transaction
   - Payment transferred to payee

---

## 🎨 UI Features to Explore

### Dashboard Stats
- See total products, stakeholders, checkpoints
- Watch numbers increase as you interact

### Product Cards
- Color-coded status badges
- Quick product information
- One-click detail view

### Checkpoint Timeline
- Visual journey of product
- Temperature/humidity indicators
- Quality pass/fail markers
- Chronological ordering

### Role Badges
- Green: Producer
- Indigo: Processor
- Amber: Distributor
- Purple: Retailer
- Pink: Consumer
- Blue: Quality Inspector

### Reputation System
- Starts at 500
- Increases with good quality checks
- Decreases with failed checks
- Color-coded: Excellent/Good/Average/Poor

---

## 🔧 Testing Different Scenarios

### Scenario 1: Quality Failure
1. Create product as Producer
2. Inspector performs quality check
3. **Uncheck "Passed"** checkbox
4. Product status → "Rejected"
5. Producer reputation decreases

### Scenario 2: Complete Journey
1. Producer creates product
2. Producer adds production checkpoint
3. Inspector approves
4. Processor adds processing checkpoint
5. Distributor adds distribution checkpoint
6. Retailer adds retail checkpoint
7. Consumer adds delivery checkpoint
8. View complete timeline with all checkpoints

### Scenario 3: Dispute Handling
1. Consumer receives product
2. Finds issue (damage, quality problem)
3. Scrolls to "Raise Dispute"
4. Enters reason: "Product arrived damaged"
5. Submit transaction
6. Product status → "Disputed"

### Scenario 4: Multiple Products
1. Create several products with different categories
2. Different expiry dates
3. Various prices
4. Track all in "My Products"

---

## 🐛 Common Issues & Solutions

### Issue: MetaMask not connecting
**Solution**: 
- Ensure MetaMask is unlocked
- Refresh page
- Try different browser

### Issue: Transaction failing
**Solution**:
- Check CELO balance
- Ensure sufficient gas
- Verify you have correct role for operation
- Check product state allows the operation

### Issue: Wrong network
**Solution**:
- Click "Switch to Celo Sepolia"
- Approve in MetaMask

### Issue: Can't see my products
**Solution**:
- Ensure you're registered
- Check "My Products" tab
- Refresh page
- Check transaction was confirmed

---

## 📊 What to Test

### ✅ Wallet Connection
- [ ] Connect MetaMask
- [ ] Switch networks
- [ ] View balance
- [ ] Change accounts

### ✅ Registration
- [ ] Register all 6 stakeholder types
- [ ] View profile information
- [ ] Check reputation scores

### ✅ Product Management
- [ ] Create product
- [ ] View all products
- [ ] View my products
- [ ] View product details

### ✅ Checkpoint System
- [ ] Add production checkpoint
- [ ] Add processing checkpoint
- [ ] Add distribution checkpoint
- [ ] Add retail checkpoint
- [ ] Add delivery checkpoint
- [ ] View checkpoint timeline

### ✅ Quality Control
- [ ] Perform quality check (pass)
- [ ] Perform quality check (fail)
- [ ] Verify reputation changes
- [ ] View quality badges

### ✅ Payments
- [ ] Create payment
- [ ] Release payment
- [ ] View payment history

### ✅ Disputes
- [ ] Raise dispute
- [ ] View disputed status

### ✅ UI/UX
- [ ] Responsive design (resize browser)
- [ ] Loading states
- [ ] Error messages
- [ ] Success confirmations
- [ ] Smooth animations

---

## 🎯 Expected Behavior

### After Connecting Wallet:
- See address in header
- See CELO balance
- Dashboard stats load
- Products list loads (if any exist)

### After Registering:
- See role badge in header
- "Register" tab disappears
- Role-specific tabs appear
- Profile information displays

### After Creating Product:
- Success message appears
- Product appears in "My Products"
- Transaction visible on Celoscan
- Can view product details

### After Adding Checkpoint:
- Checkpoint appears in timeline
- Temperature/humidity displayed
- Stakeholder info shown
- Chronological ordering maintained

### After Quality Check:
- Product status updates
- Reputation score changes
- Quality badge shows (pass/fail)
- Timeline updated

---

## 🔍 Advanced Features

### Temperature/Humidity Precision
- Frontend accepts decimals: 5.5°C, 85.2%
- Internally multiplied by 10: 55, 852
- Displayed correctly: 5.5°C, 85.2%

### IPFS Integration (Optional)
- Upload product metadata to IPFS
- Store IPFS hash in "Metadata Hash" field
- Hash saved on-chain for verification

### Multiple Accounts
- Use different MetaMask accounts for different roles
- Simulate real supply chain with 6 participants
- Test complete product journey

---

## 📈 Next Steps

1. **Test All Workflows** - Try each stakeholder type
2. **Create Multiple Products** - Test with different categories
3. **Complete Full Journey** - Product from farm to consumer
4. **Test Edge Cases** - Quality failures, disputes
5. **Check Responsive Design** - Test on mobile devices
6. **Review Documentation** - Read README for more details
7. **Prepare for Production** - Run `npm run build`

---

## 🎉 Success!

If you can:
- ✅ Connect wallet
- ✅ Register as stakeholder
- ✅ Create a product
- ✅ Add checkpoints
- ✅ Perform quality checks
- ✅ View complete timeline

**The frontend is working perfectly!** 🚀

---

## 📞 Need Help?

- Review contract documentation
- Check browser console for errors
- Verify transactions on Celoscan
- Ensure correct network and account
- Check MetaMask connection

---

**Happy Testing! 🎉**
