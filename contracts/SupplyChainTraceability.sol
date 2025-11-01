// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title SupplyChainTraceability
 * @notice Decentralized supply chain tracking from farm to market with quality verification and automated payments
 * @dev Implements product tracking, stakeholder management, quality checkpoints, and payment automation
 */
contract SupplyChainTraceability is Ownable, ReentrancyGuard {
    
    // ============================================
    // State Variables
    // ============================================
    
    uint256 public totalProducts;
    uint256 public totalStakeholders;
    uint256 public platformFeePercent = 200; // 2% fee (200 basis points)
    uint256 public accumulatedFees;
    
    // ============================================
    // Enums
    // ============================================
    
    enum StakeholderType { Producer, Processor, Distributor, Retailer, Consumer, QualityInspector }
    enum ProductStatus { Created, InTransit, QualityCheck, Approved, Rejected, Delivered, Disputed }
    enum CheckpointType { Production, Processing, Distribution, Retail, Delivery, QualityInspection }
    
    // ============================================
    // Structs
    // ============================================
    
    struct Stakeholder {
        address stakeholderAddress;
        string name;
        StakeholderType role;
        string location;
        string certifications;
        uint256 productsHandled;
        uint256 totalEarned;
        uint256 reputationScore; // 0-1000
        bool isActive;
        uint256 registeredAt;
    }
    
    struct Product {
        uint256 productId;
        string name;
        string category;
        string origin;
        address producer;
        uint256 quantity;
        string unit; // kg, tons, pieces, etc.
        uint256 totalPrice;
        ProductStatus status;
        uint256 createdAt;
        uint256 expiryDate;
        bool hasDispute;
        string metadata; // IPFS hash for additional data
    }
    
    struct Checkpoint {
        uint256 checkpointId;
        uint256 productId;
        CheckpointType checkpointType;
        address handler;
        string location;
        uint256 timestamp;
        string notes;
        string proofHash; // IPFS hash for photos/documents
        uint256 temperature; // For cold chain tracking (in Celsius * 10)
        uint256 humidity; // Humidity percentage * 10
        bool qualityPassed;
    }
    
    struct Payment {
        uint256 paymentId;
        uint256 productId;
        address payer;
        address payee;
        uint256 amount;
        string description;
        bool isReleased;
        uint256 releasedAt;
        uint256 createdAt;
    }
    
    struct QualityStandard {
        string standardName;
        string description;
        uint256 minTemperature; // Celsius * 10
        uint256 maxTemperature;
        uint256 minHumidity; // Percentage * 10
        uint256 maxHumidity;
        uint256 maxTransitDays;
        bool isActive;
    }
    
    struct Dispute {
        uint256 disputeId;
        uint256 productId;
        address initiator;
        string reason;
        bool isResolved;
        address resolver;
        string resolution;
        uint256 createdAt;
        uint256 resolvedAt;
    }
    
    // ============================================
    // Mappings
    // ============================================
    
    mapping(address => Stakeholder) public stakeholders;
    mapping(uint256 => Product) public products;
    mapping(uint256 => Checkpoint[]) public productCheckpoints;
    mapping(uint256 => Payment[]) public productPayments;
    mapping(string => QualityStandard) public qualityStandards; // category => standard
    mapping(uint256 => Dispute) public disputes;
    mapping(address => uint256[]) public stakeholderProducts;
    mapping(uint256 => address[]) public productStakeholders;
    
    uint256 public totalCheckpoints;
    uint256 public totalPayments;
    uint256 public totalDisputes;
    
    // ============================================
    // Events
    // ============================================
    
    event StakeholderRegistered(address indexed stakeholder, string name, StakeholderType role);
    event ProductCreated(uint256 indexed productId, string name, address indexed producer, uint256 price);
    event CheckpointAdded(uint256 indexed productId, uint256 checkpointId, CheckpointType checkpointType, address indexed handler);
    event ProductStatusUpdated(uint256 indexed productId, ProductStatus oldStatus, ProductStatus newStatus);
    event PaymentCreated(uint256 indexed paymentId, uint256 indexed productId, address indexed payee, uint256 amount);
    event PaymentReleased(uint256 indexed paymentId, address indexed payee, uint256 amount);
    event QualityStandardSet(string indexed category, string standardName);
    event DisputeRaised(uint256 indexed disputeId, uint256 indexed productId, address indexed initiator);
    event DisputeResolved(uint256 indexed disputeId, address indexed resolver);
    event ReputationUpdated(address indexed stakeholder, uint256 newScore);
    
    // ============================================
    // Modifiers
    // ============================================
    
    modifier onlyRegistered() {
        require(stakeholders[msg.sender].isActive, "Not a registered stakeholder");
        _;
    }
    
    modifier onlyProducer(uint256 _productId) {
        require(products[_productId].producer == msg.sender, "Not the producer");
        _;
    }
    
    modifier onlyQualityInspector() {
        require(
            stakeholders[msg.sender].role == StakeholderType.QualityInspector,
            "Not a quality inspector"
        );
        _;
    }
    
    modifier productExists(uint256 _productId) {
        require(_productId > 0 && _productId <= totalProducts, "Product does not exist");
        _;
    }
    
    // ============================================
    // Constructor
    // ============================================
    
    constructor() Ownable(msg.sender) {
        // Set default quality standards
        _setDefaultStandards();
    }
    
    // ============================================
    // Stakeholder Functions
    // ============================================
    
    /**
     * @notice Register as a stakeholder in the supply chain
     * @param _name Name of the stakeholder
     * @param _role Role in the supply chain
     * @param _location Physical location
     * @param _certifications Certifications held (comma-separated)
     */
    function registerStakeholder(
        string memory _name,
        StakeholderType _role,
        string memory _location,
        string memory _certifications
    ) external {
        require(!stakeholders[msg.sender].isActive, "Already registered");
        require(bytes(_name).length > 0, "Name required");
        
        stakeholders[msg.sender] = Stakeholder({
            stakeholderAddress: msg.sender,
            name: _name,
            role: _role,
            location: _location,
            certifications: _certifications,
            productsHandled: 0,
            totalEarned: 0,
            reputationScore: 500, // Start with neutral score
            isActive: true,
            registeredAt: block.timestamp
        });
        
        totalStakeholders++;
        
        emit StakeholderRegistered(msg.sender, _name, _role);
    }
    
    /**
     * @notice Update stakeholder information
     */
    function updateStakeholder(
        string memory _name,
        string memory _location,
        string memory _certifications
    ) external onlyRegistered {
        Stakeholder storage stakeholder = stakeholders[msg.sender];
        stakeholder.name = _name;
        stakeholder.location = _location;
        stakeholder.certifications = _certifications;
    }
    
    // ============================================
    // Product Functions
    // ============================================
    
    /**
     * @notice Create a new product in the supply chain
     * @param _name Product name
     * @param _category Product category
     * @param _origin Origin location
     * @param _quantity Quantity
     * @param _unit Unit of measurement
     * @param _totalPrice Total price for the product
     * @param _expiryDate Expiry timestamp
     * @param _metadata IPFS hash for additional data
     */
    function createProduct(
        string memory _name,
        string memory _category,
        string memory _origin,
        uint256 _quantity,
        string memory _unit,
        uint256 _totalPrice,
        uint256 _expiryDate,
        string memory _metadata
    ) external onlyRegistered payable {
        require(bytes(_name).length > 0, "Product name required");
        require(_quantity > 0, "Quantity must be positive");
        require(_totalPrice > 0, "Price must be positive");
        require(_expiryDate > block.timestamp, "Expiry must be in future");
        require(msg.value >= _totalPrice, "Insufficient payment");
        
        totalProducts++;
        
        products[totalProducts] = Product({
            productId: totalProducts,
            name: _name,
            category: _category,
            origin: _origin,
            producer: msg.sender,
            quantity: _quantity,
            unit: _unit,
            totalPrice: _totalPrice,
            status: ProductStatus.Created,
            createdAt: block.timestamp,
            expiryDate: _expiryDate,
            hasDispute: false,
            metadata: _metadata
        });
        
        stakeholderProducts[msg.sender].push(totalProducts);
        productStakeholders[totalProducts].push(msg.sender);
        
        stakeholders[msg.sender].productsHandled++;
        
        // Add initial checkpoint
        _addCheckpoint(
            totalProducts,
            CheckpointType.Production,
            msg.sender,
            _origin,
            "Product created",
            "",
            0,
            0,
            true
        );
        
        emit ProductCreated(totalProducts, _name, msg.sender, _totalPrice);
    }
    
    /**
     * @notice Add a checkpoint to track product journey
     */
    function addCheckpoint(
        uint256 _productId,
        CheckpointType _checkpointType,
        string memory _location,
        string memory _notes,
        string memory _proofHash,
        uint256 _temperature,
        uint256 _humidity
    ) external onlyRegistered productExists(_productId) {
        Product storage product = products[_productId];
        require(product.status != ProductStatus.Delivered, "Product already delivered");
        require(product.status != ProductStatus.Rejected, "Product rejected");
        
        bool qualityPassed = _checkQualityStandards(
            product.category,
            _temperature,
            _humidity
        );
        
        _addCheckpoint(
            _productId,
            _checkpointType,
            msg.sender,
            _location,
            _notes,
            _proofHash,
            _temperature,
            _humidity,
            qualityPassed
        );
        
        // Update product status based on checkpoint
        if (_checkpointType == CheckpointType.QualityInspection) {
            _updateProductStatus(
                _productId,
                qualityPassed ? ProductStatus.Approved : ProductStatus.Rejected
            );
        } else if (_checkpointType == CheckpointType.Delivery) {
            _updateProductStatus(_productId, ProductStatus.Delivered);
        } else {
            _updateProductStatus(_productId, ProductStatus.InTransit);
        }
        
        // Track stakeholder involvement
        if (!_isStakeholderInProduct(_productId, msg.sender)) {
            productStakeholders[_productId].push(msg.sender);
            stakeholderProducts[msg.sender].push(_productId);
            stakeholders[msg.sender].productsHandled++;
        }
    }
    
    /**
     * @notice Quality inspector performs quality check
     */
    function performQualityCheck(
        uint256 _productId,
        string memory _location,
        string memory _notes,
        string memory _proofHash,
        uint256 _temperature,
        uint256 _humidity,
        bool _passed
    ) external onlyQualityInspector productExists(_productId) {
        Product storage product = products[_productId];
        require(product.status != ProductStatus.Delivered, "Product already delivered");
        
        _addCheckpoint(
            _productId,
            CheckpointType.QualityInspection,
            msg.sender,
            _location,
            _notes,
            _proofHash,
            _temperature,
            _humidity,
            _passed
        );
        
        _updateProductStatus(
            _productId,
            _passed ? ProductStatus.Approved : ProductStatus.Rejected
        );
        
        // Update producer reputation
        address producer = product.producer;
        if (_passed) {
            _increaseReputation(producer, 10);
        } else {
            _decreaseReputation(producer, 20);
        }
    }
    
    // ============================================
    // Payment Functions
    // ============================================
    
    /**
     * @notice Create a payment for a stakeholder
     */
    function createPayment(
        uint256 _productId,
        address _payee,
        uint256 _amount,
        string memory _description
    ) external onlyRegistered productExists(_productId) payable {
        require(stakeholders[_payee].isActive, "Payee not registered");
        require(_amount > 0, "Amount must be positive");
        require(msg.value >= _amount, "Insufficient payment");
        
        totalPayments++;
        
        Payment memory payment = Payment({
            paymentId: totalPayments,
            productId: _productId,
            payer: msg.sender,
            payee: _payee,
            amount: _amount,
            description: _description,
            isReleased: false,
            releasedAt: 0,
            createdAt: block.timestamp
        });
        
        productPayments[_productId].push(payment);
        
        emit PaymentCreated(totalPayments, _productId, _payee, _amount);
    }
    
    /**
     * @notice Release payment to stakeholder after milestone completion
     */
    function releasePayment(
        uint256 _productId,
        uint256 _paymentIndex
    ) external onlyRegistered productExists(_productId) nonReentrant {
        Payment[] storage payments = productPayments[_productId];
        require(_paymentIndex < payments.length, "Invalid payment index");
        
        Payment storage payment = payments[_paymentIndex];
        require(!payment.isReleased, "Payment already released");
        require(payment.payer == msg.sender, "Not the payer");
        
        // Calculate platform fee
        uint256 fee = (payment.amount * platformFeePercent) / 10000;
        uint256 paymentAmount = payment.amount - fee;
        
        payment.isReleased = true;
        payment.releasedAt = block.timestamp;
        
        accumulatedFees += fee;
        stakeholders[payment.payee].totalEarned += paymentAmount;
        
        // Increase payee reputation
        _increaseReputation(payment.payee, 5);
        
        // Transfer payment
        (bool success, ) = payment.payee.call{value: paymentAmount}("");
        require(success, "Payment transfer failed");
        
        emit PaymentReleased(payment.paymentId, payment.payee, paymentAmount);
    }
    
    /**
     * @notice Auto-release payment when product is delivered and approved
     */
    function autoReleasePayment(uint256 _productId) external productExists(_productId) {
        Product storage product = products[_productId];
        require(
            product.status == ProductStatus.Delivered || 
            product.status == ProductStatus.Approved,
            "Product not ready for payment"
        );
        require(!product.hasDispute, "Product has dispute");
        
        Payment[] storage payments = productPayments[_productId];
        for (uint256 i = 0; i < payments.length; i++) {
            if (!payments[i].isReleased) {
                Payment storage payment = payments[i];
                
                uint256 fee = (payment.amount * platformFeePercent) / 10000;
                uint256 paymentAmount = payment.amount - fee;
                
                payment.isReleased = true;
                payment.releasedAt = block.timestamp;
                
                accumulatedFees += fee;
                stakeholders[payment.payee].totalEarned += paymentAmount;
                
                _increaseReputation(payment.payee, 5);
                
                (bool success, ) = payment.payee.call{value: paymentAmount}("");
                require(success, "Payment transfer failed");
                
                emit PaymentReleased(payment.paymentId, payment.payee, paymentAmount);
            }
        }
    }
    
    // ============================================
    // Dispute Functions
    // ============================================
    
    /**
     * @notice Raise a dispute for a product
     */
    function raiseDispute(
        uint256 _productId,
        string memory _reason
    ) external onlyRegistered productExists(_productId) {
        Product storage product = products[_productId];
        require(!product.hasDispute, "Dispute already exists");
        require(bytes(_reason).length > 0, "Reason required");
        
        totalDisputes++;
        
        disputes[totalDisputes] = Dispute({
            disputeId: totalDisputes,
            productId: _productId,
            initiator: msg.sender,
            reason: _reason,
            isResolved: false,
            resolver: address(0),
            resolution: "",
            createdAt: block.timestamp,
            resolvedAt: 0
        });
        
        product.hasDispute = true;
        _updateProductStatus(_productId, ProductStatus.Disputed);
        
        emit DisputeRaised(totalDisputes, _productId, msg.sender);
    }
    
    /**
     * @notice Resolve a dispute (admin only)
     */
    function resolveDispute(
        uint256 _disputeId,
        string memory _resolution
    ) external onlyOwner {
        require(_disputeId > 0 && _disputeId <= totalDisputes, "Invalid dispute");
        Dispute storage dispute = disputes[_disputeId];
        require(!dispute.isResolved, "Already resolved");
        
        dispute.isResolved = true;
        dispute.resolver = msg.sender;
        dispute.resolution = _resolution;
        dispute.resolvedAt = block.timestamp;
        
        Product storage product = products[dispute.productId];
        product.hasDispute = false;
        
        emit DisputeResolved(_disputeId, msg.sender);
    }
    
    // ============================================
    // Quality Standards Functions
    // ============================================
    
    /**
     * @notice Set quality standard for a product category
     */
    function setQualityStandard(
        string memory _category,
        string memory _standardName,
        string memory _description,
        uint256 _minTemp,
        uint256 _maxTemp,
        uint256 _minHumidity,
        uint256 _maxHumidity,
        uint256 _maxTransitDays
    ) external onlyOwner {
        qualityStandards[_category] = QualityStandard({
            standardName: _standardName,
            description: _description,
            minTemperature: _minTemp,
            maxTemperature: _maxTemp,
            minHumidity: _minHumidity,
            maxHumidity: _maxHumidity,
            maxTransitDays: _maxTransitDays,
            isActive: true
        });
        
        emit QualityStandardSet(_category, _standardName);
    }
    
    // ============================================
    // View Functions
    // ============================================
    
    function getProductCheckpoints(uint256 _productId) 
        external 
        view 
        returns (Checkpoint[] memory) 
    {
        return productCheckpoints[_productId];
    }
    
    function getProductPayments(uint256 _productId) 
        external 
        view 
        returns (Payment[] memory) 
    {
        return productPayments[_productId];
    }
    
    function getStakeholderProducts(address _stakeholder) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return stakeholderProducts[_stakeholder];
    }
    
    function getProductStakeholders(uint256 _productId) 
        external 
        view 
        returns (address[] memory) 
    {
        return productStakeholders[_productId];
    }
    
    function isStakeholder(address _address) external view returns (bool) {
        return stakeholders[_address].isActive;
    }
    
    // ============================================
    // Internal Functions
    // ============================================
    
    function _addCheckpoint(
        uint256 _productId,
        CheckpointType _checkpointType,
        address _handler,
        string memory _location,
        string memory _notes,
        string memory _proofHash,
        uint256 _temperature,
        uint256 _humidity,
        bool _qualityPassed
    ) internal {
        totalCheckpoints++;
        
        Checkpoint memory checkpoint = Checkpoint({
            checkpointId: totalCheckpoints,
            productId: _productId,
            checkpointType: _checkpointType,
            handler: _handler,
            location: _location,
            timestamp: block.timestamp,
            notes: _notes,
            proofHash: _proofHash,
            temperature: _temperature,
            humidity: _humidity,
            qualityPassed: _qualityPassed
        });
        
        productCheckpoints[_productId].push(checkpoint);
        
        emit CheckpointAdded(_productId, totalCheckpoints, _checkpointType, _handler);
    }
    
    function _updateProductStatus(uint256 _productId, ProductStatus _newStatus) internal {
        ProductStatus oldStatus = products[_productId].status;
        products[_productId].status = _newStatus;
        
        emit ProductStatusUpdated(_productId, oldStatus, _newStatus);
    }
    
    function _checkQualityStandards(
        string memory _category,
        uint256 _temperature,
        uint256 _humidity
    ) internal view returns (bool) {
        QualityStandard memory standard = qualityStandards[_category];
        
        if (!standard.isActive) {
            return true; // No standard set, pass by default
        }
        
        if (_temperature > 0) {
            if (_temperature < standard.minTemperature || _temperature > standard.maxTemperature) {
                return false;
            }
        }
        
        if (_humidity > 0) {
            if (_humidity < standard.minHumidity || _humidity > standard.maxHumidity) {
                return false;
            }
        }
        
        return true;
    }
    
    function _isStakeholderInProduct(uint256 _productId, address _stakeholder) 
        internal 
        view 
        returns (bool) 
    {
        address[] memory stakeholderList = productStakeholders[_productId];
        for (uint256 i = 0; i < stakeholderList.length; i++) {
            if (stakeholderList[i] == _stakeholder) {
                return true;
            }
        }
        return false;
    }
    
    function _increaseReputation(address _stakeholder, uint256 _points) internal {
        Stakeholder storage stakeholder = stakeholders[_stakeholder];
        if (stakeholder.reputationScore + _points <= 1000) {
            stakeholder.reputationScore += _points;
        } else {
            stakeholder.reputationScore = 1000;
        }
        
        emit ReputationUpdated(_stakeholder, stakeholder.reputationScore);
    }
    
    function _decreaseReputation(address _stakeholder, uint256 _points) internal {
        Stakeholder storage stakeholder = stakeholders[_stakeholder];
        if (stakeholder.reputationScore >= _points) {
            stakeholder.reputationScore -= _points;
        } else {
            stakeholder.reputationScore = 0;
        }
        
        emit ReputationUpdated(_stakeholder, stakeholder.reputationScore);
    }
    
    function _setDefaultStandards() internal {
        // Fresh Produce
        qualityStandards["Fresh Produce"] = QualityStandard({
            standardName: "Fresh Produce Standard",
            description: "Cold chain requirements for fresh fruits and vegetables",
            minTemperature: 20, // 2°C
            maxTemperature: 80, // 8°C
            minHumidity: 850, // 85%
            maxHumidity: 950, // 95%
            maxTransitDays: 7,
            isActive: true
        });
        
        // Dairy
        qualityStandards["Dairy"] = QualityStandard({
            standardName: "Dairy Cold Chain",
            description: "Temperature control for dairy products",
            minTemperature: 10, // 1°C
            maxTemperature: 40, // 4°C
            minHumidity: 0,
            maxHumidity: 1000,
            maxTransitDays: 5,
            isActive: true
        });
        
        // Grains
        qualityStandards["Grains"] = QualityStandard({
            standardName: "Grain Storage Standard",
            description: "Humidity control for grain storage",
            minTemperature: 0,
            maxTemperature: 250, // 25°C
            minHumidity: 100, // 10%
            maxHumidity: 140, // 14%
            maxTransitDays: 30,
            isActive: true
        });
    }
    
    // ============================================
    // Admin Functions
    // ============================================
    
    function setPlatformFee(uint256 _newFeePercent) external onlyOwner {
        require(_newFeePercent <= 1000, "Fee too high"); // Max 10%
        platformFeePercent = _newFeePercent;
    }
    
    function withdrawFees() external onlyOwner nonReentrant {
        uint256 amount = accumulatedFees;
        require(amount > 0, "No fees to withdraw");
        
        accumulatedFees = 0;
        
        (bool success, ) = owner().call{value: amount}("");
        require(success, "Withdrawal failed");
    }
    
    function deactivateStakeholder(address _stakeholder) external onlyOwner {
        stakeholders[_stakeholder].isActive = false;
    }
    
    function reactivateStakeholder(address _stakeholder) external onlyOwner {
        stakeholders[_stakeholder].isActive = true;
    }
}
