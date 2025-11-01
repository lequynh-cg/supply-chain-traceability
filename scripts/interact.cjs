const hre = require("hardhat");
const { ethers } = require("hardhat");

/**
 * Example interaction script for SupplyChainTraceability contract
 * Demonstrates the complete flow from product creation to delivery
 */

async function main() {
  console.log("🔗 Connecting to deployed contract...\n");

  const contractAddress = "0xD03b7a839C87EA2B76037781a0d16c736DF22893";
  const contract = await ethers.getContractAt(
    "SupplyChainTraceability",
    contractAddress
  );

  const [producer, processor, distributor, inspector] =
    await ethers.getSigners();

  console.log("👥 Using accounts:");
  console.log("   Producer:", producer.address);
  console.log("   Processor:", processor.address);
  console.log("   Distributor:", distributor.address);
  console.log("   Inspector:", inspector.address);
  console.log();

  // ============================================
  // Step 1: Register Stakeholders
  // ============================================
  console.log("📝 Step 1: Registering stakeholders...");

  try {
    // Check if already registered
    const isProducerRegistered = await contract.isStakeholder(producer.address);
    
    if (!isProducerRegistered) {
      const tx1 = await contract
        .connect(producer)
        .registerStakeholder(
          "Green Valley Farm",
          0, // Producer
          "Kiambu, Kenya",
          "Organic Certified, GlobalGAP"
        );
      await tx1.wait();
      console.log("   ✅ Producer registered");
    } else {
      console.log("   ℹ️  Producer already registered");
    }

    const isProcessorRegistered = await contract.isStakeholder(
      processor.address
    );
    if (!isProcessorRegistered) {
      const tx2 = await contract
        .connect(processor)
        .registerStakeholder(
          "Fresh Pack Processing",
          1, // Processor
          "Nairobi, Kenya",
          "HACCP Certified"
        );
      await tx2.wait();
      console.log("   ✅ Processor registered");
    } else {
      console.log("   ℹ️  Processor already registered");
    }

    const isDistributorRegistered = await contract.isStakeholder(
      distributor.address
    );
    if (!isDistributorRegistered) {
      const tx3 = await contract
        .connect(distributor)
        .registerStakeholder(
          "Swift Logistics",
          2, // Distributor
          "Mombasa, Kenya",
          "ISO 9001"
        );
      await tx3.wait();
      console.log("   ✅ Distributor registered");
    } else {
      console.log("   ℹ️  Distributor already registered");
    }

    const isInspectorRegistered = await contract.isStakeholder(
      inspector.address
    );
    if (!isInspectorRegistered) {
      const tx4 = await contract
        .connect(inspector)
        .registerStakeholder(
          "Kenya Quality Assurance",
          5, // Quality Inspector
          "Nairobi, Kenya",
          "ISO 17025, KEBS Certified"
        );
      await tx4.wait();
      console.log("   ✅ Inspector registered");
    } else {
      console.log("   ℹ️  Inspector already registered");
    }
  } catch (error) {
    console.log("   ⚠️  Registration error:", error.message);
  }

  console.log();

  // ============================================
  // Step 2: Create Product
  // ============================================
  console.log("📦 Step 2: Creating product...");

  const expiryDate = Math.floor(Date.now() / 1000) + 30 * 86400; // 30 days
  const productPrice = ethers.parseEther("10"); // 10 CELO

  try {
    const tx = await contract.connect(producer).createProduct(
      "Organic Avocados",
      "Fresh Produce",
      "Murang'a, Kenya",
      500, // 500 kg
      "kg",
      productPrice,
      expiryDate,
      "ipfs://QmExample123", // Replace with real IPFS hash
      { value: productPrice }
    );

    const receipt = await tx.wait();
    const productCount = await contract.totalProducts();
    const productId = productCount;

    console.log("   ✅ Product created with ID:", productId.toString());
    console.log("   📊 Name: Organic Avocados");
    console.log("   🏷️  Category: Fresh Produce");
    console.log("   📏 Quantity: 500 kg");
    console.log("   💰 Price:", ethers.formatEther(productPrice), "CELO");
    console.log();

    // ============================================
    // Step 3: Add Processing Checkpoint
    // ============================================
    console.log("🏭 Step 3: Adding processing checkpoint...");

    const tx2 = await contract.connect(processor).addCheckpoint(
      productId,
      1, // Processing
      "Processing Plant, Nairobi",
      "Avocados sorted, graded, and packed in cold storage",
      "ipfs://QmProcessingProof",
      50, // 5.0°C
      900 // 90% humidity
    );
    await tx2.wait();
    console.log("   ✅ Processing checkpoint added");
    console.log("   🌡️  Temperature: 5.0°C");
    console.log("   💧 Humidity: 90%");
    console.log();

    // ============================================
    // Step 4: Quality Inspection
    // ============================================
    console.log("🔍 Step 4: Performing quality inspection...");

    const tx3 = await contract.connect(inspector).performQualityCheck(
      productId,
      "Quality Lab, Nairobi",
      "Temperature test: PASSED\nVisual inspection: PASSED\nPesticide test: PASSED",
      "ipfs://QmQualityReport",
      55, // 5.5°C
      880, // 88% humidity
      true // PASSED
    );
    await tx3.wait();
    console.log("   ✅ Quality check PASSED");
    console.log("   📋 All tests successful");
    console.log();

    // ============================================
    // Step 5: Create Payment for Processor
    // ============================================
    console.log("💳 Step 5: Creating payment for processor...");

    const processingFee = ethers.parseEther("3"); // 3 CELO

    const tx4 = await contract.connect(producer).createPayment(
      productId,
      processor.address,
      processingFee,
      "Processing and packaging services",
      { value: processingFee }
    );
    await tx4.wait();
    console.log("   ✅ Payment created");
    console.log("   💰 Amount:", ethers.formatEther(processingFee), "CELO");
    console.log("   👤 Payee:", processor.address);
    console.log();

    // ============================================
    // Step 6: Release Payment
    // ============================================
    console.log("💸 Step 6: Releasing payment...");

    const tx5 = await contract.connect(producer).releasePayment(productId, 0);
    await tx5.wait();
    console.log("   ✅ Payment released to processor");
    console.log("   📊 Platform fee (2%) deducted");
    console.log();

    // ============================================
    // Step 7: Add Distribution Checkpoint
    // ============================================
    console.log("🚚 Step 7: Adding distribution checkpoint...");

    const tx6 = await contract.connect(distributor).addCheckpoint(
      productId,
      2, // Distribution
      "Cold Storage Warehouse, Mombasa",
      "Ready for distribution to retail stores",
      "ipfs://QmDistributionProof",
      45, // 4.5°C
      870 // 87% humidity
    );
    await tx6.wait();
    console.log("   ✅ Distribution checkpoint added");
    console.log("   📍 Location: Cold Storage Warehouse, Mombasa");
    console.log();

    // ============================================
    // Step 8: View Product Journey
    // ============================================
    console.log("📊 Step 8: Viewing complete product journey...\n");

    const product = await contract.products(productId);
    const checkpoints = await contract.getProductCheckpoints(productId);
    const payments = await contract.getProductPayments(productId);
    const stakeholderList = await contract.getProductStakeholders(productId);

    console.log("📦 PRODUCT DETAILS:");
    console.log("   Name:", product.name);
    console.log("   Category:", product.category);
    console.log("   Origin:", product.origin);
    console.log("   Quantity:", product.quantity.toString(), product.unit);
    console.log("   Status:", getStatusName(product.status));
    console.log("   Producer:", product.producer);
    console.log();

    console.log("🛤️  CHECKPOINTS:", checkpoints.length.toString());
    for (let i = 0; i < checkpoints.length; i++) {
      const cp = checkpoints[i];
      console.log(`   ${i + 1}. ${getCheckpointTypeName(cp.checkpointType)}`);
      console.log(`      Location: ${cp.location}`);
      console.log(`      Handler: ${cp.handler}`);
      console.log(`      Notes: ${cp.notes}`);
      if (cp.temperature > 0) {
        console.log(
          `      Temperature: ${Number(cp.temperature) / 10}°C`
        );
      }
      if (cp.humidity > 0) {
        console.log(`      Humidity: ${Number(cp.humidity) / 10}%`);
      }
      console.log(
        `      Quality: ${cp.qualityPassed ? "✅ PASSED" : "❌ FAILED"}`
      );
      console.log();
    }

    console.log("💰 PAYMENTS:", payments.length.toString());
    for (let i = 0; i < payments.length; i++) {
      const payment = payments[i];
      console.log(`   ${i + 1}. ${payment.description}`);
      console.log(`      Amount: ${ethers.formatEther(payment.amount)} CELO`);
      console.log(`      Payee: ${payment.payee}`);
      console.log(
        `      Status: ${payment.isReleased ? "✅ Released" : "⏳ Pending"}`
      );
      console.log();
    }

    console.log("👥 STAKEHOLDERS:", stakeholderList.length.toString());
    for (let i = 0; i < stakeholderList.length; i++) {
      const stakeholder = await contract.stakeholders(stakeholderList[i]);
      console.log(`   ${i + 1}. ${stakeholder.name}`);
      console.log(`      Role: ${getRoleName(stakeholder.role)}`);
      console.log(`      Address: ${stakeholderList[i]}`);
      console.log(
        `      Reputation: ${stakeholder.reputationScore.toString()}/1000`
      );
      console.log();
    }

    // ============================================
    // Final Statistics
    // ============================================
    console.log("📊 CONTRACT STATISTICS:");
    const totalProducts = await contract.totalProducts();
    const totalStakeholders = await contract.totalStakeholders();
    const platformFee = await contract.platformFeePercent();
    const accumulatedFees = await contract.accumulatedFees();

    console.log("   Total Products:", totalProducts.toString());
    console.log("   Total Stakeholders:", totalStakeholders.toString());
    console.log("   Platform Fee:", Number(platformFee) / 100 + "%");
    console.log(
      "   Accumulated Fees:",
      ethers.formatEther(accumulatedFees),
      "CELO"
    );
  } catch (error) {
    console.error("   ❌ Error:", error.message);
  }

  console.log("\n✨ Interaction complete!\n");
}

// Helper functions
function getStatusName(status) {
  const statuses = [
    "Created",
    "InTransit",
    "QualityCheck",
    "Approved",
    "Rejected",
    "Delivered",
    "Disputed",
  ];
  return statuses[status] || "Unknown";
}

function getCheckpointTypeName(type) {
  const types = [
    "Production",
    "Processing",
    "Distribution",
    "Retail",
    "Delivery",
    "Quality Inspection",
  ];
  return types[type] || "Unknown";
}

function getRoleName(role) {
  const roles = [
    "Producer",
    "Processor",
    "Distributor",
    "Retailer",
    "Consumer",
    "Quality Inspector",
  ];
  return roles[role] || "Unknown";
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
