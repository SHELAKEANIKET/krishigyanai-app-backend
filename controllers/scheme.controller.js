const getAllSchemes = async (req, res) => {
  try {
    // Static data for now
    const schemes = [
      {
        image: "scheme1.jpg",
        name: "Prime Minister Dhan-Dhaanya Krishi Yojana",
        description:
          "A comprehensive initiative to boost crop productivity, promote sustainable practices, and encourage crop diversification. The scheme integrates high-quality seeds, soil fertility enhancement, pest management, efficient irrigation, and post-harvest management. Farmers benefit not just in terms of input subsidies but also with access to better markets, improved infrastructure, and risk reduction. It aims to ensure long-term food security while improving farmers’ incomes.",
        benefits:
          "₹24,000 crore support over 6 years. Subsidies on seeds, fertilisers, irrigation, crop diversification inputs, and infrastructure. Direct benefit transfers ensure transparency. Farmers get training and assistance in adopting modern technologies.",
        eligibility:
          "Small, marginal, and medium farmers across selected districts; landholding should be cultivable; priority given to rainfed and low-yield areas.",
        how_to_apply:
          "Farmers can apply via state agriculture departments or common service centres (CSCs). Aadhaar, bank account details, and land records required. Applications also possible through local Krishi Vigyan Kendras (KVKs).",
      },
      {
        image: "scheme2.jpg",
        name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        description:
          "A flagship crop insurance scheme protecting farmers from financial loss due to crop failure caused by natural disasters, pests, and diseases. It enables farmers to take risks in adopting modern practices and protects livelihoods from climate unpredictability. Claims are settled faster using satellite imaging, drones, and digital applications.",
        benefits:
          "Premium capped at 2% for Kharif, 1.5% for Rabi, and 5% for commercial crops. Balance premium borne by central and state governments. Full sum insured paid without capping. Quick claim settlement through technology.",
        eligibility:
          "All farmers growing notified crops in notified areas. Both loanee (with KCC loans) and non-loanee farmers eligible. Must have valid land documents.",
        how_to_apply:
          "Farmers can apply via nearest bank branches, CSCs, or through the official Crop Insurance portal (pmfby.gov.in). Aadhaar, land records, and crop sowing details required.",
      },
      {
        image: "scheme3.jpg",
        name: "Weather-Based Crop Insurance Scheme",
        description:
          "This scheme insures crops against adverse weather conditions such as drought, floods, frost, cyclones, and unseasonal rains. It is index-based, so payouts are linked to recorded weather parameters instead of physical crop inspection, ensuring faster compensation.",
        benefits:
          "Quick settlement of claims since weather data drives payout decisions. Subsidized premiums. Reduces income loss due to erratic climate events.",
        eligibility:
          "Farmers cultivating notified crops in participating states. Covers both small/marginal farmers and large farmers. Tenant farmers and sharecroppers also eligible with proof.",
        how_to_apply:
          "Enrollment through banks, CSCs, or Crop Insurance portal. Aadhaar, crop details, and bank account required.",
      },
      // Add all other schemes similarly...

      {
        image: "scheme4.jpg",
        name: "Micro Irrigation Fund",
        description:
          "Promotes drip and sprinkler irrigation to reduce water wastage, enhance productivity, and ensure efficient fertilizer use (fertigation). Helps improve yields, reduces dependence on monsoon, and encourages multiple cropping.",
        benefits:
          "Subsidy up to 55% for small/marginal farmers and 45% for others. Free maintenance for 3 years. Access to institutional finance for setting up micro-irrigation.",
        eligibility:
          "All farmers with cultivable land. Priority to water-scarce and drought-prone regions. Tenant farmers and FPOs also eligible.",
        how_to_apply:
          "Farmers can register under PMKSY-MIF via their state agriculture department or CSCs. Aadhaar, land records, and bank details required.",
      },
      {
        image: "scheme5.webp",
        name: "Modernisation of Command Area Development & Water Management (M-CADWM)",
        description:
          "Upgrades irrigation systems in canal command areas by constructing lined canals, pipelines, and last-mile water delivery systems. Helps reduce water wastage, ensure equitable distribution, and improve cropping intensity.",
        benefits:
          "Government investment of ₹1,600 crore. Farmers benefit from reliable irrigation, reduced pumping costs, and equitable water distribution.",
        eligibility:
          "Farmers in identified canal command areas. Both small and medium farmers benefit. Priority for water-scarce and multi-crop zones.",
        how_to_apply:
          "Farmers do not apply individually; state irrigation departments implement the scheme and farmers in the command areas automatically benefit.",
      },
      {
        image: "scheme5.webp",
        name: "DAP Fertiliser Subsidy",
        description:
          "Ensures that Di-Ammonium Phosphate (DAP), a critical fertiliser, is available at affordable prices despite global price fluctuations. Stabilizes input costs for farmers and prevents financial burden.",
        benefits:
          "Farmers purchase DAP at stable, subsidized rates (~₹1,350 per bag). Government bears international market fluctuations.",
        eligibility: "All farmers purchasing DAP fertilisers.",
        how_to_apply:
          "No application needed. Subsidy applied directly at manufacturer/retailer level. Farmers purchase at reduced price.",
      },
      {
        image: "scheme7.jpg",
        name: "Kisan Credit Card (KCC) Scheme",
        description:
          "Provides timely and affordable credit to farmers for crop cultivation, allied activities (dairy, poultry, fisheries), and household needs. Reduces dependency on informal lenders and ensures availability of working capital.",
        benefits:
          "Loan up to ₹3 lakh at 4% annual interest (with timely repayment incentive). Crop insurance bundled. Flexible withdrawal and repayment options.",
        eligibility:
          "All farmers including small/marginal, tenant farmers, and sharecroppers. Must have cultivable land or proof of farming activity.",
        how_to_apply:
          "Apply at banks (public/private/RRBs/cooperatives). Aadhaar, land records, identity proof, and bank account details required.",
      },
      {
        image: "scheme8.jpg",
        name: "Krishi Samruddhi",
        description:
          "Comprehensive program to enhance farm incomes by investing in modern infrastructure, mechanisation, digital agriculture, and input subsidies. Supports climate-resilient agriculture, promotes FPOs, and provides training.",
        benefits:
          "₹25,000 crore over 5 years. Grants for machinery purchase, input subsidies, and infrastructure creation. Financial support for adopting smart agriculture practices.",
        eligibility:
          "All farmers, FPOs, cooperatives, and self-help groups (SHGs). Priority to small/marginal farmers.",
        how_to_apply:
          "Farmers apply through state agriculture departments and CSCs. Aadhaar, land records, and bank account required.",
      },
      {
        image: "scheme9.jpg",
        name: "Electricity Subsidy for Lift Irrigation",
        description:
          "Provides highly subsidised electricity for irrigation pumps used in lift irrigation schemes. Reduces irrigation cost and ensures year-round cropping.",
        benefits:
          "Farmers pay just ₹1–₹1.16/unit. Government covers balance cost. Ensures affordable irrigation for drought-prone areas.",
        eligibility:
          "Farmers registered under lift irrigation cooperatives or state schemes.",
        how_to_apply:
          "Farmers apply through state electricity boards or irrigation departments. ID proof, land documents, and irrigation scheme membership required.",
      },
      {
        image: "scheme10.jpg",
        name: "MahaAgri-AI Policy",
        description:
          "Promotes use of artificial intelligence, drones, IoT sensors, and big data in farming. Helps in predictive farming, early disease detection, precision input usage, and yield forecasting.",
        benefits:
          "₹500 crore allocation. Farmers get subsidised access to AI-based tools, drone spraying, and training programs.",
        eligibility:
          "Small/marginal farmers, FPOs, startups in agriculture technology, and rural youth entrepreneurs.",
        how_to_apply:
          "Apply via state agriculture universities, Krishi Vigyan Kendras, or AI innovation centres. Aadhaar and KCC details required.",
      },
      {
        image: "scheme11.jpg",
        name: "Bhavantar Yojana",
        description:
          "Provides income support by paying the difference when market prices fall below MSP or threshold rates. Direct cash transfer ensures income stability.",
        benefits:
          "Compensation transferred directly to bank accounts. Covers oilseeds, pulses, and other commercial crops.",
        eligibility:
          "Farmers selling eligible crops in notified mandis. Aadhaar-linked bank account required.",
        how_to_apply:
          "Registration through state agriculture marketing boards or online portals. Crop sale receipts required for claim.",
      },
      {
        image: "scheme12.jpg",
        name: "Chief Minister Sustainable Agriculture Irrigation Scheme",
        description:
          "Encourages creation of farm ponds, check dams, and rainwater harvesting structures to store water for irrigation. Promotes climate resilience and reduces drought impact.",
        benefits:
          "Subsidy from ₹14,000–₹75,000 per pond. Improves water security and crop yield.",
        eligibility:
          "Small/marginal farmers owning cultivable land. Priority to rainfed areas.",
        how_to_apply:
          "Farmers apply through district agriculture offices. Land records, Aadhaar, and bank account details required.",
      },
      {
        image: "scheme13.jpg",
        name: "Reduced GST on Agricultural Machinery",
        description:
          "Helps farmers adopt modern machinery like tractors, harvesters, and tillers at lower cost. Boosts mechanisation and reduces labour dependency.",
        benefits:
          "GST reduction of 7–13% on tractors, harvesters, and implements. Combined with subsidies, reduces upfront cost significantly.",
        eligibility: "All farmers purchasing machinery.",
        how_to_apply:
          "Farmers benefit directly at purchase. Subsidy claimed through agriculture department or direct dealer schemes.",
      },
      {
        image: "scheme14.jpg",
        name: "Muradpur Solar-Powered Lift Irrigation Scheme",
        description:
          "Introduces renewable energy-based irrigation by powering pumps with solar panels. Ensures irrigation access in remote areas, reduces energy costs, and supports sustainable agriculture.",
        benefits:
          "Cuts diesel/electricity bills. Ensures reliable irrigation and supports multiple cropping cycles annually.",
        eligibility:
          "Farmers in regions with low electricity access. Priority to tribal and hilly areas.",
        how_to_apply:
          "Applications via state renewable energy development agencies (like MNRE, MEDA). Requires Aadhaar, land documents, and KCC account.",
      },
    ];

    res.json({
      status: "success",
      data: schemes.map((s, index) => ({
        id: index + 1,
        image: s.image,
        name: s.name,
        description: s.description,
        benefits: s.benefits,
        eligibility: s.eligibility,
        how_to_apply: s.how_to_apply,
      })),
    });
  } catch (err) {
    console.error("❌ Error fetching schemes:", err);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

export { getAllSchemes };
