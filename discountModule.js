//  Application Order: Coupon > On Top > Seasonal


export class DiscountModule {
  // Campaign categories
  static CATEGORIES = {
    COUPON: "Coupon",
    ON_TOP: "On Top",
    SEASONAL: "Seasonal"
  };

  static CAMPAIGN_ORDER = ["Coupon", "On Top", "Seasonal"];

  static CAMPAIGN_TYPES = {
    FIXED_AMOUNT: "Fixed amount",
    PERCENTAGE_DISCOUNT: "Percentage discount",
    PERCENTAGE_BY_CATEGORY: "Percentage discount by item category",
    DISCOUNT_BY_POINTS: "Discount by points",
    SPECIAL_CAMPAIGNS: "Special campaigns"
  };

  static calculateFinalPrice(items, campaigns, options = {}) {
    try {
      this.validateItems(items);
      this.validateCampaigns(campaigns);
      this.validateOptions(options);

      const initialTotal = this.calculateCartTotal(items);

      if (initialTotal === 0) {
        return {
          success: true,
          initialTotal: 0,
          finalPrice: 0,
          totalDiscount: 0,
          appliedCampaigns: [],
          breakdown: []
        };
      }

      const selectedCampaigns = this.selectBestCampaignsPerCategory(items, campaigns, initialTotal, options);

      // Apply campaigns in order: Coupon > On Top > Seasonal
      const result = this.applyCampaignsInOrder(items, selectedCampaigns, initialTotal, options);

      return {
        success: true,
        initialTotal: Math.round(initialTotal),
        finalPrice: Math.round(Math.max(0, result.finalPrice)),
        totalDiscount: Math.round(initialTotal - Math.max(0, result.finalPrice)),
        appliedCampaigns: result.appliedCampaigns,
        breakdown: result.breakdown
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        initialTotal: 0,
        finalPrice: 0,
        totalDiscount: 0,
        appliedCampaigns: [],
        breakdown: []
      };
    }
  }

  static validateItems(items) {
    if (!Array.isArray(items)) {
      throw new Error("Cart items must be an array");
    }

    if (items.length === 0) {
      throw new Error("Cart items cannot be empty");
    }

    items.forEach((item, index) => {
      if (!item || typeof item !== "object") {
        throw new Error(`Invalid item at index ${index}: must be an object`);
      }
       if (typeof item.price !== "number" || item.price < 0 || !Number.isFinite(item.price)) {
        throw new Error(`Invalid price for item at index ${index}: must be a non-negative finite number`);
      }

      if (item.quantity !== undefined) {
        if (typeof item.quantity !== "number" || item.quantity <= 0 || !Number.isInteger(item.quantity) || !Number.isFinite(item.quantity)) {
          throw new Error(`Invalid quantity for item at index ${index}: must be a positive integer`);
        }
      }

      if (item.category !== undefined && typeof item.category !== "string") {
        throw new Error(`Invalid category for item at index ${index}: must be a string`);
      }
    });
  }

  static validateCampaigns(campaigns) {
    if (!Array.isArray(campaigns)) {
      throw new Error("Campaigns must be an array");
    }

    campaigns.forEach((campaign, index) => {
      if (!campaign || typeof campaign !== "object") {
        throw new Error(`Invalid campaign at index ${index}: must be an object`);
      }

      if (!campaign.type || typeof campaign.type !== "string") {
        throw new Error(`Campaign at index ${index} missing or invalid type`);
      }

      if (!campaign.category || typeof campaign.category !== "string") {
        throw new Error(`Campaign at index ${index} missing or invalid category`);
      }

      const validCategories = Object.values(this.CATEGORIES);
      if (!validCategories.includes(campaign.category)) {
        throw new Error(`Campaign at index ${index} has invalid category: ${campaign.category}`);
      }

      this.validateCampaignParameters(campaign, index);
    });
  }


 static validateCampaignParameters(campaign, index) {
  switch (campaign.type) {
    case this.CAMPAIGN_TYPES.FIXED_AMOUNT:
      if (typeof campaign.amount !== "number" || campaign.amount < 0 || !Number.isFinite(campaign.amount)) {
        throw new Error(`Campaign at index ${index}: amount must be a non-negative finite number`);
      }
      break;

    case this.CAMPAIGN_TYPES.PERCENTAGE_DISCOUNT:
      if (typeof campaign.percentage !== "number" || campaign.percentage < 0 || campaign.percentage > 100 || !Number.isFinite(campaign.percentage)) {
        throw new Error(`Campaign at index ${index}: percentage must be between 0 and 100`);
      }
      break;

    case this.CAMPAIGN_TYPES.PERCENTAGE_BY_CATEGORY:
      if (typeof campaign.discountPercentage !== "number" || campaign.discountPercentage < 0 || campaign.discountPercentage > 100 || !Number.isFinite(campaign.discountPercentage)) {
        throw new Error(`Campaign at index ${index}: discountPercentage must be between 0 and 100`);
      }
      if (!campaign.itemCategory || typeof campaign.itemCategory !== "string") {
        throw new Error(`Campaign at index ${index}: itemCategory is required and must be a string`);
      }
      break;

    case this.CAMPAIGN_TYPES.DISCOUNT_BY_POINTS:
      if (typeof campaign.maxDiscountPercent !== "number" || campaign.maxDiscountPercent < 0 || campaign.maxDiscountPercent > 100 || !Number.isFinite(campaign.maxDiscountPercent)) {
        throw new Error(`Campaign at index ${index}: maxDiscountPercent must be between 0 and 100`);
      }
      break;

    case this.CAMPAIGN_TYPES.SPECIAL_CAMPAIGNS:
      if (typeof campaign.everyX !== "number" || campaign.everyX <= 0 || !Number.isFinite(campaign.everyX)) {
        throw new Error(`Campaign at index ${index}: everyX must be a positive finite number`);
      }
      if (typeof campaign.discountY !== "number" || campaign.discountY < 0 || !Number.isFinite(campaign.discountY)) {
        throw new Error(`Campaign at index ${index}: discountY must be a non-negative finite number`);
      }
      break;

    default:
      throw new Error(`Campaign at index ${index}: unknown campaign type: ${campaign.type}`);
  }
}

   static validateOptions(options) {
    if (options === null || options === undefined) {
      return;
    }

    if (typeof options !== "object" || Array.isArray(options)) {
      throw new Error("Options must be an object");
    }

    if (options.customerPoints !== undefined) {
      if (typeof options.customerPoints !== "number" || options.customerPoints < 0 || !Number.isFinite(options.customerPoints)) {
        throw new Error("customerPoints must be a non-negative finite number");
      }
    }
  }


  static calculateCartTotal(items) {
    return items.reduce((total, item) => {
      const quantity = item.quantity || 1;
      return total + (item.price * quantity);
    }, 0);
  }

 static applyCampaign(items, campaign, currentPrice, options) {
  const safeOptions = options || {};

  switch (campaign.type) {
    case this.CAMPAIGN_TYPES.FIXED_AMOUNT:
      return this.applyFixedAmount(currentPrice, campaign);

    case this.CAMPAIGN_TYPES.PERCENTAGE_DISCOUNT:
      return this.applyPercentageDiscount(currentPrice, campaign);

    case this.CAMPAIGN_TYPES.PERCENTAGE_BY_CATEGORY:
      return this.applyPercentageByCategory(items, currentPrice, campaign);

    case this.CAMPAIGN_TYPES.DISCOUNT_BY_POINTS:
      return this.applyDiscountByPoints(currentPrice, campaign, safeOptions);

    case this.CAMPAIGN_TYPES.SPECIAL_CAMPAIGNS:
      return this.applySpecialCampaign(currentPrice, campaign);

    default:
      return {
        priceBeforeDiscount: currentPrice,
        newPrice: currentPrice,
        discount: 0,
        details: 'Unknown campaign type'
      };
  }
}

  // Apply fixed amount discount
  static applyFixedAmount(currentPrice, campaign) {
    const discount = Math.min(campaign.amount, currentPrice);
    return {
      priceBeforeDiscount: currentPrice,
      newPrice: currentPrice - discount,
      discount: discount,
      details: `Fixed discount of ${campaign.amount} THB applied`
    };
  }

  //Apply percentage discount to entire cart

  static applyPercentageDiscount(currentPrice, campaign) {
    const discount = currentPrice * (campaign.percentage / 100);
    return {
      priceBeforeDiscount: currentPrice,
      newPrice: currentPrice - discount,
      discount: discount,
      details: `${campaign.percentage}% discount applied to entire cart`
    };
  }

 
  //  Apply percentage discount to specific category items
   
  static applyPercentageByCategory(items, currentPrice, campaign) {
    // Calculate total of items in target category (from original prices)
    const categoryTotal = items
      .filter(item => item.category === campaign.itemCategory)
      .reduce((sum, item) => {
        const quantity = item.quantity || 1;
        return sum + (item.price * quantity);
      }, 0);

    if (categoryTotal === 0) {
      return {
        priceBeforeDiscount: currentPrice,
        newPrice: currentPrice,
        discount: 0,
        details: `No items found in category: ${campaign.itemCategory}`
      };
    }

    // Discount is based on category total, not current price
    const discount = categoryTotal * (campaign.discountPercentage / 100);

    return {
      priceBeforeDiscount: currentPrice,
      newPrice: currentPrice - discount,
      discount: discount,
      details: `${campaign.discountPercentage}% discount applied to ${campaign.itemCategory} items (${categoryTotal} THB)`
    };
  }

    static applySpecialCampaign(currentPrice, campaign) {
    const times = Math.floor(currentPrice / campaign.everyX);
    const discount = times * campaign.discountY;

    return {
      priceBeforeDiscount: currentPrice,
      newPrice: currentPrice - discount,
      discount: discount,
      details: `${campaign.discountY} THB discount for every ${campaign.everyX} THB (applied ${times} times)`
    };
  }

static applyDiscountByPoints(currentPrice, campaign, options) {
  const customerPoints = options.customerPoints || 0;

  if (customerPoints === 0 || customerPoints < 0) {
    return {
      priceBeforeDiscount: currentPrice,
      newPrice: currentPrice,
      discount: 0,
      details: `No customer points available`
    };
  }

  const maxDiscount = currentPrice * (campaign.maxDiscountPercent / 100);
  const pointsValue = customerPoints;
  const actualDiscount = Math.min(pointsValue, maxDiscount, currentPrice);

  return {
    priceBeforeDiscount: currentPrice,
    newPrice: currentPrice - actualDiscount,
    discount: actualDiscount,
    details: `${actualDiscount} THB discount using ${customerPoints} points (capped at ${campaign.maxDiscountPercent}%)`
  };
}

// group by campaigns
  static selectBestCampaignsPerCategory(items, campaigns, currentTotal, options) {
    const campaignsByCategory = {};
    campaigns.forEach(campaign => {
      if (!campaignsByCategory[campaign.category]) {
        campaignsByCategory[campaign.category] = [];
      }
      campaignsByCategory[campaign.category].push(campaign);
    });

    const selectedByCategory = {};
    let tempTotal = currentTotal;

    for (const category of this.CAMPAIGN_ORDER) {
      const categoryCampaigns = campaignsByCategory[category] || [];
      
      if (categoryCampaigns.length > 0) {
        let bestCampaign = null;
        let bestDiscount = 0;

        for (const campaign of categoryCampaigns) {
          const result = this.applyCampaign(items, campaign, tempTotal, options);
          if (result.discount > bestDiscount) {
            bestDiscount = result.discount;
            bestCampaign = campaign;
          }
        }

        if (bestCampaign) {
          selectedByCategory[category] = bestCampaign;
          tempTotal = tempTotal - bestDiscount;
        }
      }
    }

    return selectedByCategory;
  }

  static applyCampaignsInOrder(items, selectedCampaigns, initialTotal, options) {
    let currentPrice = initialTotal;
    const appliedCampaigns = [];
    const breakdown = [];

    // Apply campaigns in order
    for (const category of this.CAMPAIGN_ORDER) {
      const campaign = selectedCampaigns[category];
      
      if (campaign && currentPrice > 0) {
        const result = this.applyCampaign(items, campaign, currentPrice, options);
        
        if (result.discount > 0) {
          currentPrice = result.newPrice;
          appliedCampaigns.push({
            type: campaign.type,
            category: campaign.category,
            discount: Math.round(result.discount)
          });
          breakdown.push({
            campaign: campaign.type,
            category: campaign.category,
            priceBeforeDiscount: Math.round(result.priceBeforeDiscount),
            discount: Math.round(result.discount),
            priceAfterDiscount: Math.round(result.newPrice),
            details: result.details
          });
        }
      }
    }

    return {
      finalPrice: currentPrice,
      appliedCampaigns,
      breakdown
    };
  }




}