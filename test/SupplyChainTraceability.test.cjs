const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("SupplyChainTraceability", function () {
  let supplyChain;
  let owner, producer, processor, distributor, retailer, consumer, inspector;
  let productId;

  beforeEach(async function () {
    [owner, producer, processor, distributor, retailer, consumer, inspector] =
      await ethers.getSigners();

    const SupplyChainTraceability = await ethers.getContractFactory(
      "SupplyChainTraceability"
    );
    supplyChain = await SupplyChainTraceability.deploy();
    await supplyChain.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await supplyChain.owner()).to.equal(owner.address);
    });

    it("Should initialize with zero products and stakeholders", async function () {
      expect(await supplyChain.totalProducts()).to.equal(0);
      expect(await supplyChain.totalStakeholders()).to.equal(0);
    });

    it("Should set default platform fee to 2%", async function () {
      expect(await supplyChain.platformFeePercent()).to.equal(200);
    });

    it("Should have default quality standards set", async function () {
      const freshProduceStd = await supplyChain.qualityStandards("Fresh Produce");
      expect(freshProduceStd.isActive).to.be.true;
      expect(freshProduceStd.standardName).to.equal("Fresh Produce Standard");
    });
  });

  describe("Stakeholder Registration", function () {
    it("Should register a producer stakeholder", async function () {
      await expect(
        supplyChain
          .connect(producer)
          .registerStakeholder("Green Farm", 0, "Kenya", "Organic Certified")
      )
        .to.emit(supplyChain, "StakeholderRegistered")
        .withArgs(producer.address, "Green Farm", 0);

      const stakeholder = await supplyChain.stakeholders(producer.address);
      expect(stakeholder.name).to.equal("Green Farm");
      expect(stakeholder.role).to.equal(0); // Producer
      expect(stakeholder.isActive).to.be.true;
      expect(stakeholder.reputationScore).to.equal(500);
    });

    it("Should register a quality inspector", async function () {
      await supplyChain
        .connect(inspector)
        .registerStakeholder("Inspector Co", 5, "Nairobi", "ISO Certified");

      const stakeholder = await supplyChain.stakeholders(inspector.address);
      expect(stakeholder.role).to.equal(5); // QualityInspector
    });

    it("Should not allow duplicate registration", async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Farm", 0, "Location", "Cert");

      await expect(
        supplyChain
          .connect(producer)
          .registerStakeholder("Another Farm", 0, "Location", "Cert")
      ).to.be.revertedWith("Already registered");
    });

    it("Should update stakeholder information", async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Farm", 0, "Location", "Cert");

      await supplyChain
        .connect(producer)
        .updateStakeholder("Updated Farm", "New Location", "New Cert");

      const stakeholder = await supplyChain.stakeholders(producer.address);
      expect(stakeholder.name).to.equal("Updated Farm");
      expect(stakeholder.location).to.equal("New Location");
    });

    it("Should increment total stakeholders", async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Farm", 0, "Location", "Cert");

      expect(await supplyChain.totalStakeholders()).to.equal(1);

      await supplyChain
        .connect(processor)
        .registerStakeholder("Processor", 1, "Location", "Cert");

      expect(await supplyChain.totalStakeholders()).to.equal(2);
    });
  });

  describe("Product Creation", function () {
    beforeEach(async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Green Farm", 0, "Kenya", "Organic");
    });

    it("Should create a product with payment", async function () {
      const expiryDate = (await time.latest()) + 86400 * 30; // 30 days
      const price = ethers.parseEther("10");

      await expect(
        supplyChain.connect(producer).createProduct(
          "Organic Tomatoes",
          "Fresh Produce",
          "Kiambu, Kenya",
          1000, // quantity
          "kg",
          price,
          expiryDate,
          "ipfs://metadata",
          { value: price }
        )
      )
        .to.emit(supplyChain, "ProductCreated")
        .withArgs(1, "Organic Tomatoes", producer.address, price);

      expect(await supplyChain.totalProducts()).to.equal(1);

      const product = await supplyChain.products(1);
      expect(product.name).to.equal("Organic Tomatoes");
      expect(product.producer).to.equal(producer.address);
      expect(product.status).to.equal(0); // Created
    });

    it("Should add initial checkpoint on creation", async function () {
      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("5");

      await supplyChain.connect(producer).createProduct(
        "Bananas",
        "Fresh Produce",
        "Mombasa",
        500,
        "kg",
        price,
        expiryDate,
        "ipfs://data",
        { value: price }
      );

      const checkpoints = await supplyChain.getProductCheckpoints(1);
      expect(checkpoints.length).to.equal(1);
      expect(checkpoints[0].checkpointType).to.equal(0); // Production
      expect(checkpoints[0].handler).to.equal(producer.address);
    });

    it("Should require sufficient payment", async function () {
      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("10");

      await expect(
        supplyChain.connect(producer).createProduct(
          "Product",
          "Category",
          "Origin",
          100,
          "kg",
          price,
          expiryDate,
          "ipfs://",
          { value: ethers.parseEther("5") } // Insufficient
        )
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should require future expiry date", async function () {
      const pastDate = (await time.latest()) - 86400; // Yesterday
      const price = ethers.parseEther("10");

      await expect(
        supplyChain.connect(producer).createProduct(
          "Product",
          "Category",
          "Origin",
          100,
          "kg",
          price,
          pastDate,
          "ipfs://",
          { value: price }
        )
      ).to.be.revertedWith("Expiry must be in future");
    });

    it("Should track producer's products", async function () {
      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("5");

      await supplyChain.connect(producer).createProduct(
        "Product1",
        "Category",
        "Origin",
        100,
        "kg",
        price,
        expiryDate,
        "ipfs://",
        { value: price }
      );

      await supplyChain.connect(producer).createProduct(
        "Product2",
        "Category",
        "Origin",
        200,
        "kg",
        price,
        expiryDate,
        "ipfs://",
        { value: price }
      );

      const products = await supplyChain.getStakeholderProducts(producer.address);
      expect(products.length).to.equal(2);
      expect(products[0]).to.equal(1);
      expect(products[1]).to.equal(2);
    });
  });

  describe("Checkpoint Management", function () {
    beforeEach(async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Origin", "Cert");
      await supplyChain
        .connect(processor)
        .registerStakeholder("Processor", 1, "Factory", "Cert");

      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("10");

      await supplyChain.connect(producer).createProduct(
        "Coffee Beans",
        "Grains",
        "Ethiopia",
        1000,
        "kg",
        price,
        expiryDate,
        "ipfs://coffee",
        { value: price }
      );
    });

    it("Should add processing checkpoint", async function () {
      await expect(
        supplyChain.connect(processor).addCheckpoint(
          1, // productId
          1, // CheckpointType.Processing
          "Processing Plant",
          "Beans processed and roasted",
          "ipfs://proof",
          200, // 20°C
          120 // 12% humidity
        )
      )
        .to.emit(supplyChain, "CheckpointAdded")
        .withArgs(1, 2, 1, processor.address);

      const checkpoints = await supplyChain.getProductCheckpoints(1);
      expect(checkpoints.length).to.equal(2); // Production + Processing
      expect(checkpoints[1].checkpointType).to.equal(1); // Processing
      expect(checkpoints[1].handler).to.equal(processor.address);
    });

    it("Should update product status to InTransit", async function () {
      await supplyChain.connect(processor).addCheckpoint(
        1,
        2, // Distribution
        "Warehouse",
        "In transit",
        "ipfs://",
        180,
        110
      );

      const product = await supplyChain.products(1);
      expect(product.status).to.equal(1); // InTransit
    });

    it("Should track multiple checkpoints", async function () {
      await supplyChain.connect(processor).addCheckpoint(
        1,
        1,
        "Factory",
        "Processing",
        "ipfs://1",
        200,
        120
      );

      await supplyChain
        .connect(distributor)
        .registerStakeholder("Distributor", 2, "City", "Cert");

      await supplyChain.connect(distributor).addCheckpoint(
        1,
        2,
        "Distribution Center",
        "Ready for delivery",
        "ipfs://2",
        180,
        100
      );

      const checkpoints = await supplyChain.getProductCheckpoints(1);
      expect(checkpoints.length).to.equal(3);
    });

    it("Should check quality standards", async function () {
      // Grains standard: temp 0-250 (0-25°C), humidity 100-140 (10-14%)
      await supplyChain.connect(processor).addCheckpoint(
        1,
        1,
        "Location",
        "Good conditions",
        "ipfs://",
        200, // 20°C - within range
        120 // 12% - within range
      );

      const checkpoints = await supplyChain.getProductCheckpoints(1);
      expect(checkpoints[1].qualityPassed).to.be.true;
    });

    it("Should fail quality check for bad conditions", async function () {
      await supplyChain.connect(processor).addCheckpoint(
        1,
        1,
        "Location",
        "Hot storage",
        "ipfs://",
        300, // 30°C - too hot for grains
        200 // 20% - too humid
      );

      const checkpoints = await supplyChain.getProductCheckpoints(1);
      expect(checkpoints[1].qualityPassed).to.be.false;
    });

    it("Should track stakeholder involvement", async function () {
      await supplyChain.connect(processor).addCheckpoint(
        1,
        1,
        "Location",
        "Processing",
        "ipfs://",
        200,
        120
      );

      const stakeholderList = await supplyChain.getProductStakeholders(1);
      expect(stakeholderList).to.include(producer.address);
      expect(stakeholderList).to.include(processor.address);
    });
  });

  describe("Quality Inspection", function () {
    beforeEach(async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Farm", "Cert");
      await supplyChain
        .connect(inspector)
        .registerStakeholder("Inspector", 5, "Lab", "ISO");

      const expiryDate = (await time.latest()) + 86400 * 7;
      const price = ethers.parseEther("5");

      await supplyChain.connect(producer).createProduct(
        "Milk",
        "Dairy",
        "Dairy Farm",
        100,
        "liters",
        price,
        expiryDate,
        "ipfs://milk",
        { value: price }
      );
    });

    it("Should perform quality inspection", async function () {
      await supplyChain.connect(inspector).performQualityCheck(
        1,
        "Quality Lab",
        "All tests passed",
        "ipfs://test-results",
        30, // 3°C
        0,
        true // passed
      );

      const checkpoints = await supplyChain.getProductCheckpoints(1);
      const inspectionCheckpoint = checkpoints[1];
      expect(inspectionCheckpoint.checkpointType).to.equal(5); // QualityInspection
      expect(inspectionCheckpoint.qualityPassed).to.be.true;
    });

    it("Should update status to Approved on passed inspection", async function () {
      await supplyChain.connect(inspector).performQualityCheck(
        1,
        "Lab",
        "Passed",
        "ipfs://",
        30,
        0,
        true
      );

      const product = await supplyChain.products(1);
      expect(product.status).to.equal(3); // Approved
    });

    it("Should update status to Rejected on failed inspection", async function () {
      await supplyChain.connect(inspector).performQualityCheck(
        1,
        "Lab",
        "Contamination detected",
        "ipfs://",
        30,
        0,
        false // failed
      );

      const product = await supplyChain.products(1);
      expect(product.status).to.equal(4); // Rejected
    });

    it("Should increase producer reputation on pass", async function () {
      await supplyChain.connect(inspector).performQualityCheck(
        1,
        "Lab",
        "Excellent quality",
        "ipfs://",
        30,
        0,
        true
      );

      const stakeholder = await supplyChain.stakeholders(producer.address);
      expect(stakeholder.reputationScore).to.equal(510); // 500 + 10
    });

    it("Should decrease producer reputation on fail", async function () {
      await supplyChain.connect(inspector).performQualityCheck(
        1,
        "Lab",
        "Poor quality",
        "ipfs://",
        30,
        0,
        false
      );

      const stakeholder = await supplyChain.stakeholders(producer.address);
      expect(stakeholder.reputationScore).to.equal(480); // 500 - 20
    });

    it("Should only allow quality inspectors to inspect", async function () {
      await expect(
        supplyChain.connect(producer).performQualityCheck(
          1,
          "Lab",
          "Notes",
          "ipfs://",
          30,
          0,
          true
        )
      ).to.be.revertedWith("Not a quality inspector");
    });
  });

  describe("Payment Management", function () {
    beforeEach(async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Farm", "Cert");
      await supplyChain
        .connect(processor)
        .registerStakeholder("Processor", 1, "Factory", "Cert");

      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("20");

      await supplyChain.connect(producer).createProduct(
        "Product",
        "Category",
        "Origin",
        100,
        "kg",
        price,
        expiryDate,
        "ipfs://",
        { value: price }
      );
    });

    it("Should create a payment", async function () {
      const paymentAmount = ethers.parseEther("5");

      await expect(
        supplyChain
          .connect(producer)
          .createPayment(1, processor.address, paymentAmount, "Processing fee", {
            value: paymentAmount,
          })
      )
        .to.emit(supplyChain, "PaymentCreated")
        .withArgs(1, 1, processor.address, paymentAmount);

      const payments = await supplyChain.getProductPayments(1);
      expect(payments.length).to.equal(1);
      expect(payments[0].payee).to.equal(processor.address);
      expect(payments[0].amount).to.equal(paymentAmount);
      expect(payments[0].isReleased).to.be.false;
    });

    it("Should release payment to processor", async function () {
      const paymentAmount = ethers.parseEther("5");

      await supplyChain
        .connect(producer)
        .createPayment(1, processor.address, paymentAmount, "Processing", {
          value: paymentAmount,
        });

      const balanceBefore = await ethers.provider.getBalance(processor.address);

      await supplyChain.connect(producer).releasePayment(1, 0);

      const balanceAfter = await ethers.provider.getBalance(processor.address);

      // Should receive payment minus 2% fee
      const expectedPayment = (paymentAmount * 9800n) / 10000n;
      expect(balanceAfter - balanceBefore).to.be.closeTo(
        expectedPayment,
        ethers.parseEther("0.001")
      );
    });

    it("Should accumulate platform fees", async function () {
      const paymentAmount = ethers.parseEther("10");

      await supplyChain
        .connect(producer)
        .createPayment(1, processor.address, paymentAmount, "Fee", {
          value: paymentAmount,
        });

      await supplyChain.connect(producer).releasePayment(1, 0);

      const expectedFee = (paymentAmount * 200n) / 10000n; // 2%
      expect(await supplyChain.accumulatedFees()).to.equal(expectedFee);
    });

    it("Should increase payee reputation on payment", async function () {
      const paymentAmount = ethers.parseEther("5");

      await supplyChain
        .connect(producer)
        .createPayment(1, processor.address, paymentAmount, "Payment", {
          value: paymentAmount,
        });

      await supplyChain.connect(producer).releasePayment(1, 0);

      const stakeholder = await supplyChain.stakeholders(processor.address);
      expect(stakeholder.reputationScore).to.equal(505); // 500 + 5
    });

    it("Should not release payment twice", async function () {
      const paymentAmount = ethers.parseEther("5");

      await supplyChain
        .connect(producer)
        .createPayment(1, processor.address, paymentAmount, "Payment", {
          value: paymentAmount,
        });

      await supplyChain.connect(producer).releasePayment(1, 0);

      await expect(
        supplyChain.connect(producer).releasePayment(1, 0)
      ).to.be.revertedWith("Payment already released");
    });

    it("Should auto-release payments when product approved", async function () {
      const paymentAmount = ethers.parseEther("5");

      await supplyChain
        .connect(producer)
        .createPayment(1, processor.address, paymentAmount, "Payment", {
          value: paymentAmount,
        });

      // Set product to approved
      await supplyChain
        .connect(inspector)
        .registerStakeholder("Inspector", 5, "Lab", "ISO");
      await supplyChain.connect(inspector).performQualityCheck(
        1,
        "Lab",
        "Passed",
        "ipfs://",
        200,
        100,
        true
      );

      await supplyChain.autoReleasePayment(1);

      const payments = await supplyChain.getProductPayments(1);
      expect(payments[0].isReleased).to.be.true;
    });
  });

  describe("Dispute Management", function () {
    beforeEach(async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Farm", "Cert");

      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("10");

      await supplyChain.connect(producer).createProduct(
        "Product",
        "Category",
        "Origin",
        100,
        "kg",
        price,
        expiryDate,
        "ipfs://",
        { value: price }
      );
    });

    it("Should raise a dispute", async function () {
      await expect(
        supplyChain.connect(producer).raiseDispute(1, "Product damaged in transit")
      )
        .to.emit(supplyChain, "DisputeRaised")
        .withArgs(1, 1, producer.address);

      const dispute = await supplyChain.disputes(1);
      expect(dispute.productId).to.equal(1);
      expect(dispute.initiator).to.equal(producer.address);
      expect(dispute.isResolved).to.be.false;

      const product = await supplyChain.products(1);
      expect(product.hasDispute).to.be.true;
      expect(product.status).to.equal(6); // Disputed
    });

    it("Should resolve a dispute", async function () {
      await supplyChain.connect(producer).raiseDispute(1, "Issue");

      await expect(
        supplyChain.connect(owner).resolveDispute(1, "Refund approved")
      )
        .to.emit(supplyChain, "DisputeResolved")
        .withArgs(1, owner.address);

      const dispute = await supplyChain.disputes(1);
      expect(dispute.isResolved).to.be.true;
      expect(dispute.resolver).to.equal(owner.address);

      const product = await supplyChain.products(1);
      expect(product.hasDispute).to.be.false;
    });

    it("Should not allow duplicate disputes", async function () {
      await supplyChain.connect(producer).raiseDispute(1, "Issue");

      await expect(
        supplyChain.connect(producer).raiseDispute(1, "Another issue")
      ).to.be.revertedWith("Dispute already exists");
    });

    it("Should only allow owner to resolve disputes", async function () {
      await supplyChain.connect(producer).raiseDispute(1, "Issue");

      await expect(
        supplyChain.connect(producer).resolveDispute(1, "Resolution")
      ).to.be.revertedWith("OwnableUnauthorizedAccount");
    });
  });

  describe("Admin Functions", function () {
    it("Should set platform fee", async function () {
      await supplyChain.connect(owner).setPlatformFee(300); // 3%
      expect(await supplyChain.platformFeePercent()).to.equal(300);
    });

    it("Should not allow fee higher than 10%", async function () {
      await expect(
        supplyChain.connect(owner).setPlatformFee(1100)
      ).to.be.revertedWith("Fee too high");
    });

    it("Should withdraw accumulated fees", async function () {
      // Setup and create payment with fee
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Farm", "Cert");
      await supplyChain
        .connect(processor)
        .registerStakeholder("Processor", 1, "Factory", "Cert");

      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("10");

      await supplyChain.connect(producer).createProduct(
        "Product",
        "Category",
        "Origin",
        100,
        "kg",
        price,
        expiryDate,
        "ipfs://",
        { value: price }
      );

      const paymentAmount = ethers.parseEther("5");
      await supplyChain
        .connect(producer)
        .createPayment(1, processor.address, paymentAmount, "Payment", {
          value: paymentAmount,
        });

      await supplyChain.connect(producer).releasePayment(1, 0);

      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
      await supplyChain.connect(owner).withdrawFees();
      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);

      expect(ownerBalanceAfter).to.be.gt(ownerBalanceBefore);
      expect(await supplyChain.accumulatedFees()).to.equal(0);
    });

    it("Should deactivate stakeholder", async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Farm", "Cert");

      await supplyChain.connect(owner).deactivateStakeholder(producer.address);

      const stakeholder = await supplyChain.stakeholders(producer.address);
      expect(stakeholder.isActive).to.be.false;
    });

    it("Should reactivate stakeholder", async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Farm", "Cert");

      await supplyChain.connect(owner).deactivateStakeholder(producer.address);
      await supplyChain.connect(owner).reactivateStakeholder(producer.address);

      const stakeholder = await supplyChain.stakeholders(producer.address);
      expect(stakeholder.isActive).to.be.true;
    });

    it("Should set quality standard", async function () {
      await supplyChain.connect(owner).setQualityStandard(
        "Meat",
        "Meat Cold Chain",
        "Temperature control for meat products",
        -20, // -2°C
        40, // 4°C
        0,
        1000,
        3 // days
      );

      const standard = await supplyChain.qualityStandards("Meat");
      expect(standard.isActive).to.be.true;
      expect(standard.standardName).to.equal("Meat Cold Chain");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await supplyChain
        .connect(producer)
        .registerStakeholder("Producer", 0, "Farm", "Cert");

      const expiryDate = (await time.latest()) + 86400 * 30;
      const price = ethers.parseEther("10");

      await supplyChain.connect(producer).createProduct(
        "Product",
        "Category",
        "Origin",
        100,
        "kg",
        price,
        expiryDate,
        "ipfs://",
        { value: price }
      );
    });

    it("Should check if address is stakeholder", async function () {
      expect(await supplyChain.isStakeholder(producer.address)).to.be.true;
      expect(await supplyChain.isStakeholder(processor.address)).to.be.false;
    });

    it("Should get product checkpoints", async function () {
      const checkpoints = await supplyChain.getProductCheckpoints(1);
      expect(checkpoints.length).to.be.gt(0);
    });

    it("Should get stakeholder products", async function () {
      const products = await supplyChain.getStakeholderProducts(producer.address);
      expect(products.length).to.equal(1);
      expect(products[0]).to.equal(1);
    });

    it("Should get product stakeholders", async function () {
      const stakeholderList = await supplyChain.getProductStakeholders(1);
      expect(stakeholderList).to.include(producer.address);
    });
  });
});
