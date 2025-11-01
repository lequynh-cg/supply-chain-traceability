import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import {
  CONTRACT_ADDRESS,
  CONTRACT_ABI,
  CELO_SEPOLIA_CONFIG,
  STAKEHOLDER_TYPES,
  PRODUCT_STATUS,
  CHECKPOINT_TYPES,
  QUALITY_CATEGORIES,
  MIN_PAYMENT,
  PLATFORM_FEE
} from './config'

function App() {
  // ============================================
  // State Management
  // ============================================
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [contract, setContract] = useState(null)
  const [balance, setBalance] = useState('0')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Tab management
  const [activeTab, setActiveTab] = useState('register')
  
  // Stakeholder data
  const [stakeholder, setStakeholder] = useState(null)
  const [isRegistered, setIsRegistered] = useState(false)
  
  // Products
  const [allProducts, setAllProducts] = useState([])
  const [myProducts, setMyProducts] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [productDetails, setProductDetails] = useState(null)
  
  // Contract stats
  const [contractStats, setContractStats] = useState({
    totalProducts: 0,
    totalStakeholders: 0,
    totalCheckpoints: 0,
    totalPayments: 0,
    platformFee: 0
  })
  
  // ============================================
  // Wallet Connection
  // ============================================
  const connectWallet = async () => {
    try {
      setError('')
      
      if (!window.ethereum) {
        setError('Please install MetaMask to use this DApp')
        return
      }
      
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })
      
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await web3Provider.getSigner()
      const userAddress = await signer.getAddress()
      
      const supplyChainContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      )
      
      setAccount(userAddress)
      setProvider(web3Provider)
      setContract(supplyChainContract)
      
      const bal = await web3Provider.getBalance(userAddress)
      setBalance(ethers.formatEther(bal))
      
      await checkUserRegistration(supplyChainContract, userAddress)
      await loadContractStats(supplyChainContract)
      
      setSuccess('Wallet connected successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error('Connection error:', err)
      setError('Failed to connect wallet: ' + err.message)
    }
  }
  
  const switchToCeloSepolia = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: CELO_SEPOLIA_CONFIG.chainId }],
      })
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [CELO_SEPOLIA_CONFIG],
          })
        } catch (addError) {
          setError('Failed to add Celo Sepolia network')
        }
      }
    }
  }
  
  // ============================================
  // Data Loading Functions
  // ============================================
  const checkUserRegistration = async (contractInstance, address) => {
    try {
      const isReg = await contractInstance.isStakeholder(address)
      setIsRegistered(isReg)
      
      if (isReg) {
        const stakeholderData = await contractInstance.stakeholders(address)
        setStakeholder({
          address: stakeholderData.stakeholderAddress,
          name: stakeholderData.name,
          role: Number(stakeholderData.role),
          location: stakeholderData.location,
          certifications: stakeholderData.certifications,
          productsHandled: Number(stakeholderData.productsHandled),
          totalEarned: ethers.formatEther(stakeholderData.totalEarned),
          reputationScore: Number(stakeholderData.reputationScore),
          isActive: stakeholderData.isActive,
          registeredAt: Number(stakeholderData.registeredAt)
        })
        
        await loadMyProducts(contractInstance, address)
      }
    } catch (err) {
      console.error('Error checking registration:', err)
    }
  }
  
  const loadAllProducts = async () => {
    if (!contract) return
    
    try {
      setLoading(true)
      const total = await contract.totalProducts()
      const products = []
      
      for (let i = 1; i <= Number(total); i++) {
        try {
          const product = await contract.products(i)
          products.push({
            id: Number(product.productId),
            name: product.name,
            category: product.category,
            origin: product.origin,
            producer: product.producer,
            quantity: Number(product.quantity),
            unit: product.unit,
            totalPrice: ethers.formatEther(product.totalPrice),
            status: Number(product.status),
            createdAt: Number(product.createdAt),
            expiryDate: Number(product.expiryDate),
            hasDispute: product.hasDispute,
            metadata: product.metadata
          })
        } catch (err) {
          console.error(`Error loading product ${i}:`, err)
        }
      }
      
      setAllProducts(products)
    } catch (err) {
      console.error('Error loading products:', err)
      setError('Failed to load products')
    } finally {
      setLoading(false)
    }
  }
  
  const loadMyProducts = async (contractInstance, address) => {
    try {
      const productIds = await contractInstance.getStakeholderProducts(address)
      const products = []
      
      for (let id of productIds) {
        try {
          const product = await contractInstance.products(id)
          products.push({
            id: Number(product.productId),
            name: product.name,
            category: product.category,
            origin: product.origin,
            producer: product.producer,
            quantity: Number(product.quantity),
            unit: product.unit,
            totalPrice: ethers.formatEther(product.totalPrice),
            status: Number(product.status),
            createdAt: Number(product.createdAt),
            expiryDate: Number(product.expiryDate),
            hasDispute: product.hasDispute,
            metadata: product.metadata
          })
        } catch (err) {
          console.error(`Error loading product ${id}:`, err)
        }
      }
      
      setMyProducts(products)
    } catch (err) {
      console.error('Error loading my products:', err)
    }
  }
  
  const loadProductDetails = async (productId) => {
    if (!contract) return
    
    try {
      setLoading(true)
      
      const product = await contract.products(productId)
      const checkpoints = await contract.getProductCheckpoints(productId)
      const payments = await contract.getProductPayments(productId)
      const stakeholdersList = await contract.getProductStakeholders(productId)
      
      setProductDetails({
        product: {
          id: Number(product.productId),
          name: product.name,
          category: product.category,
          origin: product.origin,
          producer: product.producer,
          quantity: Number(product.quantity),
          unit: product.unit,
          totalPrice: ethers.formatEther(product.totalPrice),
          status: Number(product.status),
          createdAt: Number(product.createdAt),
          expiryDate: Number(product.expiryDate),
          hasDispute: product.hasDispute,
          metadata: product.metadata
        },
        checkpoints: checkpoints.map(cp => ({
          id: Number(cp.checkpointId),
          productId: Number(cp.productId),
          type: Number(cp.checkpointType),
          handler: cp.handler,
          location: cp.location,
          timestamp: Number(cp.timestamp),
          notes: cp.notes,
          proofHash: cp.proofHash,
          temperature: Number(cp.temperature) / 10,
          humidity: Number(cp.humidity) / 10,
          qualityPassed: cp.qualityPassed
        })),
        payments: payments.map(p => ({
          id: Number(p.paymentId),
          productId: Number(p.productId),
          payer: p.payer,
          payee: p.payee,
          amount: ethers.formatEther(p.amount),
          description: p.description,
          isReleased: p.isReleased,
          releasedAt: Number(p.releasedAt),
          createdAt: Number(p.createdAt)
        })),
        stakeholders: stakeholdersList
      })
    } catch (err) {
      console.error('Error loading product details:', err)
      setError('Failed to load product details')
    } finally {
      setLoading(false)
    }
  }
  
  const loadContractStats = async (contractInstance) => {
    try {
      const [totalProds, totalStakes, totalChecks, totalPays, fee] = await Promise.all([
        contractInstance.totalProducts(),
        contractInstance.totalStakeholders(),
        contractInstance.totalCheckpoints(),
        contractInstance.totalPayments(),
        contractInstance.platformFeePercent()
      ])
      
      setContractStats({
        totalProducts: Number(totalProds),
        totalStakeholders: Number(totalStakes),
        totalCheckpoints: Number(totalChecks),
        totalPayments: Number(totalPays),
        platformFee: Number(fee) / 100
      })
    } catch (err) {
      console.error('Error loading stats:', err)
    }
  }
  
  // ============================================
  // Transaction Functions
  // ============================================
  const handleRegister = async (e) => {
    e.preventDefault()
    if (!contract) return
    
    const formData = new FormData(e.target)
    const name = formData.get('name')
    const role = formData.get('role')
    const location = formData.get('location')
    const certifications = formData.get('certifications')
    
    try {
      setLoading(true)
      setError('')
      
      const tx = await contract.registerStakeholder(name, role, location, certifications)
      await tx.wait()
      
      setSuccess('Registration successful!')
      setTimeout(() => setSuccess(''), 3000)
      
      await checkUserRegistration(contract, account)
      await loadContractStats(contract)
      setActiveTab('products')
    } catch (err) {
      console.error('Registration error:', err)
      setError('Registration failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  
  const handleCreateProduct = async (e) => {
    e.preventDefault()
    if (!contract) return
    
    const formData = new FormData(e.target)
    const name = formData.get('productName')
    const category = formData.get('category')
    const origin = formData.get('origin')
    const quantity = formData.get('quantity')
    const unit = formData.get('unit')
    const price = formData.get('price')
    const expiryDays = formData.get('expiryDays')
    const metadata = formData.get('metadata')
    
    try {
      setLoading(true)
      setError('')
      
      const priceWei = ethers.parseEther(price)
      const expiryTimestamp = Math.floor(Date.now() / 1000) + (Number(expiryDays) * 86400)
      
      const tx = await contract.createProduct(
        name,
        category,
        origin,
        quantity,
        unit,
        priceWei,
        expiryTimestamp,
        metadata,
        { value: priceWei }
      )
      
      await tx.wait()
      
      setSuccess('Product created successfully!')
      setTimeout(() => setSuccess(''), 3000)
      
      await loadMyProducts(contract, account)
      await loadContractStats(contract)
      e.target.reset()
    } catch (err) {
      console.error('Product creation error:', err)
      setError('Failed to create product: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  
  const handleAddCheckpoint = async (e) => {
    e.preventDefault()
    if (!contract || !selectedProduct) return
    
    const formData = new FormData(e.target)
    const checkpointType = formData.get('checkpointType')
    const location = formData.get('location')
    const notes = formData.get('notes')
    const proofHash = formData.get('proofHash')
    const temperature = formData.get('temperature')
    const humidity = formData.get('humidity')
    
    try {
      setLoading(true)
      setError('')
      
      const tempValue = temperature ? Math.round(parseFloat(temperature) * 10) : 0
      const humidityValue = humidity ? Math.round(parseFloat(humidity) * 10) : 0
      
      const tx = await contract.addCheckpoint(
        selectedProduct,
        checkpointType,
        location,
        notes,
        proofHash,
        tempValue,
        humidityValue
      )
      
      await tx.wait()
      
      setSuccess('Checkpoint added successfully!')
      setTimeout(() => setSuccess(''), 3000)
      
      await loadProductDetails(selectedProduct)
      await loadMyProducts(contract, account)
      e.target.reset()
    } catch (err) {
      console.error('Checkpoint error:', err)
      setError('Failed to add checkpoint: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  
  const handleQualityCheck = async (e) => {
    e.preventDefault()
    if (!contract || !selectedProduct) return
    
    const formData = new FormData(e.target)
    const location = formData.get('location')
    const notes = formData.get('notes')
    const proofHash = formData.get('proofHash')
    const temperature = formData.get('temperature')
    const humidity = formData.get('humidity')
    const passed = formData.get('passed') === 'true'
    
    try {
      setLoading(true)
      setError('')
      
      const tempValue = Math.round(parseFloat(temperature) * 10)
      const humidityValue = Math.round(parseFloat(humidity) * 10)
      
      const tx = await contract.performQualityCheck(
        selectedProduct,
        location,
        notes,
        proofHash,
        tempValue,
        humidityValue,
        passed
      )
      
      await tx.wait()
      
      setSuccess(`Quality check ${passed ? 'PASSED' : 'FAILED'}!`)
      setTimeout(() => setSuccess(''), 3000)
      
      await loadProductDetails(selectedProduct)
      await checkUserRegistration(contract, account)
      e.target.reset()
    } catch (err) {
      console.error('Quality check error:', err)
      setError('Failed to perform quality check: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  
  const handleCreatePayment = async (e) => {
    e.preventDefault()
    if (!contract || !selectedProduct) return
    
    const formData = new FormData(e.target)
    const payee = formData.get('payee')
    const amount = formData.get('amount')
    const description = formData.get('description')
    
    try {
      setLoading(true)
      setError('')
      
      const amountWei = ethers.parseEther(amount)
      
      const tx = await contract.createPayment(
        selectedProduct,
        payee,
        amountWei,
        description,
        { value: amountWei }
      )
      
      await tx.wait()
      
      setSuccess('Payment created successfully!')
      setTimeout(() => setSuccess(''), 3000)
      
      await loadProductDetails(selectedProduct)
      e.target.reset()
    } catch (err) {
      console.error('Payment creation error:', err)
      setError('Failed to create payment: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  
  const handleReleasePayment = async (paymentIndex) => {
    if (!contract || !selectedProduct) return
    
    try {
      setLoading(true)
      setError('')
      
      const tx = await contract.releasePayment(selectedProduct, paymentIndex)
      await tx.wait()
      
      setSuccess('Payment released successfully!')
      setTimeout(() => setSuccess(''), 3000)
      
      await loadProductDetails(selectedProduct)
      await checkUserRegistration(contract, account)
    } catch (err) {
      console.error('Payment release error:', err)
      setError('Failed to release payment: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  
  const handleRaiseDispute = async (e) => {
    e.preventDefault()
    if (!contract || !selectedProduct) return
    
    const formData = new FormData(e.target)
    const reason = formData.get('reason')
    
    try {
      setLoading(true)
      setError('')
      
      const tx = await contract.raiseDispute(selectedProduct, reason)
      await tx.wait()
      
      setSuccess('Dispute raised successfully!')
      setTimeout(() => setSuccess(''), 3000)
      
      await loadProductDetails(selectedProduct)
      e.target.reset()
    } catch (err) {
      console.error('Dispute error:', err)
      setError('Failed to raise dispute: ' + err.message)
    } finally {
      setLoading(false)
    }
  }
  
  // ============================================
  // UI Helper Functions
  // ============================================
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A'
    return new Date(timestamp * 1000).toLocaleString()
  }
  
  const formatReputation = (score) => {
    if (score >= 800) return { text: 'Excellent', color: '#10b981' }
    if (score >= 600) return { text: 'Good', color: '#35D07F' }
    if (score >= 400) return { text: 'Average', color: '#f59e0b' }
    if (score >= 200) return { text: 'Poor', color: '#ef4444' }
    return { text: 'Very Poor', color: '#dc2626' }
  }
  
  const handleViewDetails = async (productId) => {
    setSelectedProduct(productId)
    await loadProductDetails(productId)
    setActiveTab('details')
  }
  
  // ============================================
  // Effects
  // ============================================
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          window.location.reload()
        }
      })
      
      window.ethereum.on('chainChanged', () => {
        window.location.reload()
      })
    }
  }, [])
  
  useEffect(() => {
    if (contract && isRegistered) {
      loadAllProducts()
    }
  }, [contract, isRegistered])
  
  // ============================================
  // Render
  // ============================================
  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1>🌾 Supply Chain Traceability</h1>
          <p className="subtitle">Farm-to-Market Tracking on Celo</p>
          
          {!account ? (
            <div className="connect-section">
              <button onClick={connectWallet} className="btn btn-primary btn-large">
                Connect MetaMask
              </button>
              <button onClick={switchToCeloSepolia} className="btn btn-secondary">
                Switch to Celo Sepolia
              </button>
            </div>
          ) : (
            <div className="wallet-info">
              <div className="wallet-details">
                <span className="label">Account:</span>
                <span className="value">{account.slice(0, 6)}...{account.slice(-4)}</span>
              </div>
              <div className="wallet-details">
                <span className="label">Balance:</span>
                <span className="value">{parseFloat(balance).toFixed(4)} CELO</span>
              </div>
              {isRegistered && stakeholder && (
                <div className="wallet-details">
                  <span className="label">Role:</span>
                  <span className="value role-badge role-{stakeholder.role}">
                    {STAKEHOLDER_TYPES[stakeholder.role]}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Error/Success Messages */}
      {error && (
        <div className="message error-message">
          ❌ {error}
          <button onClick={() => setError('')} className="close-btn">×</button>
        </div>
      )}
      
      {success && (
        <div className="message success-message">
          ✅ {success}
          <button onClick={() => setSuccess('')} className="close-btn">×</button>
        </div>
      )}

      {/* Main Content */}
      {account && (
        <main className="main-content">
          {/* Stats Dashboard */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{contractStats.totalProducts}</div>
              <div className="stat-label">Total Products</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{contractStats.totalStakeholders}</div>
              <div className="stat-label">Stakeholders</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{contractStats.totalCheckpoints}</div>
              <div className="stat-label">Checkpoints</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{contractStats.platformFee}%</div>
              <div className="stat-label">Platform Fee</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            {!isRegistered && (
              <button
                className={`tab ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => setActiveTab('register')}
              >
                📝 Register
              </button>
            )}
            {isRegistered && (
              <>
                <button
                  className={`tab ${activeTab === 'products' ? 'active' : ''}`}
                  onClick={() => setActiveTab('products')}
                >
                  📦 All Products
                </button>
                <button
                  className={`tab ${activeTab === 'myproducts' ? 'active' : ''}`}
                  onClick={() => setActiveTab('myproducts')}
                >
                  🏷️ My Products
                </button>
                {stakeholder?.role === STAKEHOLDER_TYPES.Producer && (
                  <button
                    className={`tab ${activeTab === 'create' ? 'active' : ''}`}
                    onClick={() => setActiveTab('create')}
                  >
                    ➕ Create Product
                  </button>
                )}
                {selectedProduct && (
                  <button
                    className={`tab ${activeTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveTab('details')}
                  >
                    🔍 Product Details
                  </button>
                )}
              </>
            )}
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {/* Registration Tab */}
            {activeTab === 'register' && !isRegistered && (
              <div className="section">
                <h2>Register as Stakeholder</h2>
                <form onSubmit={handleRegister} className="form">
                  <div className="form-group">
                    <label>Name / Company Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g., Green Valley Farm"
                      className="input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Role *</label>
                    <select name="role" required className="input">
                      <option value="">Select Role</option>
                      <option value="0">🌾 Producer (Farmer/Grower)</option>
                      <option value="1">🏭 Processor (Processing Facility)</option>
                      <option value="2">🚚 Distributor (Logistics)</option>
                      <option value="3">🏪 Retailer (Store/Market)</option>
                      <option value="4">👤 Consumer (End User)</option>
                      <option value="5">🔬 Quality Inspector</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Location *</label>
                    <input
                      type="text"
                      name="location"
                      required
                      placeholder="e.g., Kiambu, Kenya"
                      className="input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Certifications</label>
                    <input
                      type="text"
                      name="certifications"
                      placeholder="e.g., Organic Certified, GlobalGAP"
                      className="input"
                    />
                  </div>
                  
                  <button type="submit" disabled={loading} className="btn btn-primary btn-large">
                    {loading ? 'Registering...' : 'Register Stakeholder'}
                  </button>
                </form>
              </div>
            )}

            {/* All Products Tab */}
            {activeTab === 'products' && isRegistered && (
              <div className="section">
                <h2>All Products ({allProducts.length})</h2>
                {loading && <p className="loading">Loading products...</p>}
                
                <div className="products-grid">
                  {allProducts.map(product => (
                    <div key={product.id} className="product-card">
                      <div className="product-header">
                        <h3>{product.name}</h3>
                        <span className={`status-badge status-${product.status}`}>
                          {PRODUCT_STATUS[product.status]}
                        </span>
                      </div>
                      
                      <div className="product-info">
                        <div className="info-row">
                          <span className="label">Category:</span>
                          <span>{product.category}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Origin:</span>
                          <span>{product.origin}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Quantity:</span>
                          <span>{product.quantity} {product.unit}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Price:</span>
                          <span>{product.totalPrice} CELO</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Expiry:</span>
                          <span>{formatDate(product.expiryDate)}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleViewDetails(product.id)}
                        className="btn btn-secondary"
                      >
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* My Products Tab */}
            {activeTab === 'myproducts' && isRegistered && (
              <div className="section">
                <h2>My Products ({myProducts.length})</h2>
                
                {stakeholder && (
                  <div className="profile-card">
                    <h3>{stakeholder.name}</h3>
                    <div className="profile-stats">
                      <div>
                        <span className="label">Role:</span>
                        <span className="role-badge role-{stakeholder.role}">
                          {STAKEHOLDER_TYPES[stakeholder.role]}
                        </span>
                      </div>
                      <div>
                        <span className="label">Location:</span>
                        <span>{stakeholder.location}</span>
                      </div>
                      <div>
                        <span className="label">Products Handled:</span>
                        <span>{stakeholder.productsHandled}</span>
                      </div>
                      <div>
                        <span className="label">Total Earned:</span>
                        <span>{stakeholder.totalEarned} CELO</span>
                      </div>
                      <div>
                        <span className="label">Reputation:</span>
                        <span
                          className="reputation-score"
                          style={{ color: formatReputation(stakeholder.reputationScore).color }}
                        >
                          {stakeholder.reputationScore}/1000 - {formatReputation(stakeholder.reputationScore).text}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="products-grid">
                  {myProducts.map(product => (
                    <div key={product.id} className="product-card">
                      <div className="product-header">
                        <h3>{product.name}</h3>
                        <span className={`status-badge status-${product.status}`}>
                          {PRODUCT_STATUS[product.status]}
                        </span>
                      </div>
                      
                      <div className="product-info">
                        <div className="info-row">
                          <span className="label">Category:</span>
                          <span>{product.category}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Quantity:</span>
                          <span>{product.quantity} {product.unit}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Price:</span>
                          <span>{product.totalPrice} CELO</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleViewDetails(product.id)}
                        className="btn btn-primary"
                      >
                        Manage Product
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Create Product Tab */}
            {activeTab === 'create' && isRegistered && stakeholder?.role === STAKEHOLDER_TYPES.Producer && (
              <div className="section">
                <h2>Create New Product</h2>
                <form onSubmit={handleCreateProduct} className="form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Product Name *</label>
                      <input
                        type="text"
                        name="productName"
                        required
                        placeholder="e.g., Organic Avocados"
                        className="input"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Category *</label>
                      <select name="category" required className="input">
                        {QUALITY_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Origin Location *</label>
                    <input
                      type="text"
                      name="origin"
                      required
                      placeholder="e.g., Murang'a, Kenya"
                      className="input"
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Quantity *</label>
                      <input
                        type="number"
                        name="quantity"
                        required
                        min="1"
                        placeholder="e.g., 500"
                        className="input"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Unit *</label>
                      <select name="unit" required className="input">
                        <option value="kg">kg</option>
                        <option value="tons">tons</option>
                        <option value="liters">liters</option>
                        <option value="pieces">pieces</option>
                        <option value="crates">crates</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Total Price (CELO) *</label>
                      <input
                        type="number"
                        name="price"
                        required
                        min={MIN_PAYMENT}
                        step="0.01"
                        placeholder="e.g., 10"
                        className="input"
                      />
                      <small className="form-help">This amount will be escrowed</small>
                    </div>
                    
                    <div className="form-group">
                      <label>Expiry (days from now) *</label>
                      <input
                        type="number"
                        name="expiryDays"
                        required
                        min="1"
                        placeholder="e.g., 30"
                        className="input"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Metadata (IPFS Hash)</label>
                    <input
                      type="text"
                      name="metadata"
                      placeholder="ipfs://QmExample..."
                      className="input"
                    />
                    <small className="form-help">Upload photos/docs to IPFS and paste hash here</small>
                  </div>
                  
                  <button type="submit" disabled={loading} className="btn btn-primary btn-large">
                    {loading ? 'Creating...' : 'Create Product & Escrow Payment'}
                  </button>
                </form>
              </div>
            )}

            {/* Product Details Tab */}
            {activeTab === 'details' && selectedProduct && productDetails && (
              <div className="section">
                <button
                  onClick={() => setActiveTab('products')}
                  className="btn btn-secondary back-btn"
                >
                  ← Back to Products
                </button>
                
                <h2>{productDetails.product.name}</h2>
                
                {/* Product Summary */}
                <div className="detail-card">
                  <h3>Product Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="label">Product ID:</span>
                      <span>#{productDetails.product.id}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Status:</span>
                      <span className={`status-badge status-${productDetails.product.status}`}>
                        {PRODUCT_STATUS[productDetails.product.status]}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Category:</span>
                      <span>{productDetails.product.category}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Origin:</span>
                      <span>{productDetails.product.origin}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Producer:</span>
                      <span className="address">{productDetails.product.producer}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Quantity:</span>
                      <span>{productDetails.product.quantity} {productDetails.product.unit}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Total Price:</span>
                      <span>{productDetails.product.totalPrice} CELO</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Created:</span>
                      <span>{formatDate(productDetails.product.createdAt)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Expiry:</span>
                      <span>{formatDate(productDetails.product.expiryDate)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Has Dispute:</span>
                      <span className={productDetails.product.hasDispute ? 'text-danger' : 'text-success'}>
                        {productDetails.product.hasDispute ? '⚠️ Yes' : '✓ No'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Checkpoints */}
                <div className="detail-card">
                  <h3>🛤️ Product Journey ({productDetails.checkpoints.length} Checkpoints)</h3>
                  <div className="checkpoint-timeline">
                    {productDetails.checkpoints.map((cp, index) => (
                      <div key={cp.id} className={`checkpoint-item ${cp.qualityPassed ? 'passed' : 'failed'}`}>
                        <div className="checkpoint-marker">{index + 1}</div>
                        <div className="checkpoint-content">
                          <div className="checkpoint-header">
                            <h4>{CHECKPOINT_TYPES[cp.type]}</h4>
                            <span className={`quality-badge ${cp.qualityPassed ? 'passed' : 'failed'}`}>
                              {cp.qualityPassed ? '✓ Passed' : '✗ Failed'}
                            </span>
                          </div>
                          <div className="checkpoint-details">
                            <div><strong>Location:</strong> {cp.location}</div>
                            <div><strong>Handler:</strong> <span className="address">{cp.handler}</span></div>
                            <div><strong>Time:</strong> {formatDate(cp.timestamp)}</div>
                            {cp.temperature > 0 && (
                              <div><strong>Temperature:</strong> {cp.temperature}°C</div>
                            )}
                            {cp.humidity > 0 && (
                              <div><strong>Humidity:</strong> {cp.humidity}%</div>
                            )}
                            {cp.notes && <div><strong>Notes:</strong> {cp.notes}</div>}
                            {cp.proofHash && (
                              <div><strong>Proof:</strong> <span className="address">{cp.proofHash}</span></div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payments */}
                <div className="detail-card">
                  <h3>💰 Payments ({productDetails.payments.length})</h3>
                  {productDetails.payments.length === 0 ? (
                    <p className="empty-message">No payments yet</p>
                  ) : (
                    <div className="payments-list">
                      {productDetails.payments.map((payment, index) => (
                        <div key={payment.id} className="payment-item">
                          <div className="payment-info">
                            <div><strong>Payment #{payment.id}</strong></div>
                            <div>Amount: <strong>{payment.amount} CELO</strong></div>
                            <div>Description: {payment.description}</div>
                            <div>Payee: <span className="address">{payment.payee}</span></div>
                            <div>
                              Status: {' '}
                              <span className={payment.isReleased ? 'text-success' : 'text-warning'}>
                                {payment.isReleased ? '✓ Released' : '⏳ Pending'}
                              </span>
                            </div>
                            {payment.isReleased && (
                              <div>Released: {formatDate(payment.releasedAt)}</div>
                            )}
                          </div>
                          {!payment.isReleased && payment.payer === account && (
                            <button
                              onClick={() => handleReleasePayment(index)}
                              disabled={loading}
                              className="btn btn-primary"
                            >
                              Release Payment
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions Section */}
                <div className="actions-section">
                  {/* Add Checkpoint (All registered except consumer) */}
                  {stakeholder && stakeholder.role !== STAKEHOLDER_TYPES.Consumer && 
                   stakeholder.role !== STAKEHOLDER_TYPES.QualityInspector && (
                    <div className="action-card">
                      <h3>Add Checkpoint</h3>
                      <form onSubmit={handleAddCheckpoint} className="form">
                        <div className="form-group">
                          <label>Checkpoint Type *</label>
                          <select name="checkpointType" required className="input">
                            <option value="">Select Type</option>
                            {stakeholder.role === STAKEHOLDER_TYPES.Producer && (
                              <option value="0">Production</option>
                            )}
                            {stakeholder.role === STAKEHOLDER_TYPES.Processor && (
                              <option value="1">Processing</option>
                            )}
                            {stakeholder.role === STAKEHOLDER_TYPES.Distributor && (
                              <option value="2">Distribution</option>
                            )}
                            {stakeholder.role === STAKEHOLDER_TYPES.Retailer && (
                              <option value="3">Retail</option>
                            )}
                            <option value="4">Delivery</option>
                          </select>
                        </div>
                        
                        <div className="form-group">
                          <label>Location *</label>
                          <input type="text" name="location" required className="input" />
                        </div>
                        
                        <div className="form-row">
                          <div className="form-group">
                            <label>Temperature (°C)</label>
                            <input
                              type="number"
                              name="temperature"
                              step="0.1"
                              placeholder="e.g., 5.5"
                              className="input"
                            />
                          </div>
                          <div className="form-group">
                            <label>Humidity (%)</label>
                            <input
                              type="number"
                              name="humidity"
                              step="0.1"
                              placeholder="e.g., 88.5"
                              className="input"
                            />
                          </div>
                        </div>
                        
                        <div className="form-group">
                          <label>Notes</label>
                          <textarea name="notes" className="input" rows="3"></textarea>
                        </div>
                        
                        <div className="form-group">
                          <label>Proof Hash (IPFS)</label>
                          <input type="text" name="proofHash" placeholder="ipfs://..." className="input" />
                        </div>
                        
                        <button type="submit" disabled={loading} className="btn btn-primary">
                          {loading ? 'Adding...' : 'Add Checkpoint'}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Quality Check (Quality Inspector only) */}
                  {stakeholder && stakeholder.role === STAKEHOLDER_TYPES.QualityInspector && (
                    <div className="action-card">
                      <h3>Perform Quality Check</h3>
                      <form onSubmit={handleQualityCheck} className="form">
                        <div className="form-group">
                          <label>Location *</label>
                          <input type="text" name="location" required className="input" />
                        </div>
                        
                        <div className="form-row">
                          <div className="form-group">
                            <label>Temperature (°C) *</label>
                            <input
                              type="number"
                              name="temperature"
                              required
                              step="0.1"
                              className="input"
                            />
                          </div>
                          <div className="form-group">
                            <label>Humidity (%) *</label>
                            <input
                              type="number"
                              name="humidity"
                              required
                              step="0.1"
                              className="input"
                            />
                          </div>
                        </div>
                        
                        <div className="form-group">
                          <label>Inspection Notes *</label>
                          <textarea name="notes" required className="input" rows="3"></textarea>
                        </div>
                        
                        <div className="form-group">
                          <label>Proof Hash (IPFS)</label>
                          <input type="text" name="proofHash" className="input" />
                        </div>
                        
                        <div className="form-group">
                          <label>Quality Test Result *</label>
                          <select name="passed" required className="input">
                            <option value="">Select Result</option>
                            <option value="true">✓ PASSED</option>
                            <option value="false">✗ FAILED</option>
                          </select>
                        </div>
                        
                        <button type="submit" disabled={loading} className="btn btn-primary">
                          {loading ? 'Submitting...' : 'Submit Quality Check'}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Create Payment */}
                  {productDetails.product.producer === account && (
                    <div className="action-card">
                      <h3>Create Payment</h3>
                      <form onSubmit={handleCreatePayment} className="form">
                        <div className="form-group">
                          <label>Payee Address *</label>
                          <input
                            type="text"
                            name="payee"
                            required
                            placeholder="0x..."
                            className="input"
                          />
                        </div>
                        
                        <div className="form-group">
                          <label>Amount (CELO) *</label>
                          <input
                            type="number"
                            name="amount"
                            required
                            min={MIN_PAYMENT}
                            step="0.01"
                            className="input"
                          />
                        </div>
                        
                        <div className="form-group">
                          <label>Description *</label>
                          <input
                            type="text"
                            name="description"
                            required
                            placeholder="e.g., Processing fee"
                            className="input"
                          />
                        </div>
                        
                        <button type="submit" disabled={loading} className="btn btn-primary">
                          {loading ? 'Creating...' : 'Create Payment'}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Raise Dispute */}
                  {!productDetails.product.hasDispute && (
                    <div className="action-card">
                      <h3>⚠️ Raise Dispute</h3>
                      <form onSubmit={handleRaiseDispute} className="form">
                        <div className="form-group">
                          <label>Reason *</label>
                          <textarea
                            name="reason"
                            required
                            placeholder="Describe the issue..."
                            className="input"
                            rows="4"
                          ></textarea>
                        </div>
                        
                        <button type="submit" disabled={loading} className="btn btn-danger">
                          {loading ? 'Raising...' : 'Raise Dispute'}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="footer">
        <p>Supply Chain Traceability on Celo Sepolia Testnet</p>
        <p className="contract-address">
          Contract: <a 
            href={`https://sepolia.celoscan.io/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {CONTRACT_ADDRESS}
          </a>
        </p>
      </footer>
    </div>
  )
}

export default App
