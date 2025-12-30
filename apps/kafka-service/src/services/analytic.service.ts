import prisma from "../../../../packages/libs/prisma";

export const updateUserAnalytics = async (event: any) => {
  try {
    const existingData = await prisma.userAnalytics.findUnique({
      where: {
        userId: event.userId,
      },
      select: { actions: true },
    });

    let updatedActions: any = existingData?.actions || [];

    const actionExists = updatedActions.some(
      (entry: any) =>
        entry.productId === event.productId && entry.action === event.action
    );

    // always store `product_view` for recommendations
    if (event.action === "product_view") {
      updatedActions.push({
        productId: event?.productId,
        shopId: event.shopId,
        action: event.action,
        timestamp: new Date(),
      });
    } else if (
      ["add_to_cart", "add_to_wishlist"].includes(event.action) &&
      !actionExists
    ) {
      updatedActions.push({
        productId: event?.productId,
        shopId: event.shopId,
        action: event?.action,
        timestamp: new Date(),
      });
    }
    // remove `add_to_cart` when `remove_from_cart` is triggered
    else if (event.action === "remove_from_cart") {
      updatedActions = updatedActions.filter(
        (entry: any) =>
          !(
            entry.productId === event.productId &&
            entry.action === "add_to_cart"
          )
      );
    }

    // remove `add_to_wishlist` when `remove_from_wishlist` is triggered
    else if (event.action === "remove_from_wishlist") {
      updatedActions = updatedActions.filter(
        (entry: any) =>
          !(
            entry.productId === event.productId &&
            entry.action === "add_to_wishlist"
          )
      );
    }

    // keep only the last hundred actions (prevents storage overload)
    if (updatedActions.length > 100) {
      updatedActions = updatedActions.slice(-100);
    }

    const extraFields: Record<string, any> = {};

    if (event.country) {
      extraFields.country = event.country;
    }

    if (event.city) {
      extraFields.city = event.city;
    }

    if (event.device) {
      extraFields.device = event.device;
    }

    // update or create user analytics
    await prisma.userAnalytics.upsert({
      where: { userId: event.userId },
      update: {
        lastActivityAt: new Date(),
        actions: updatedActions,
        ...extraFields,
      },
      create: {
        userId: event?.userId,
        lastActivityAt: new Date(),
        actions: updatedActions,
        ...extraFields,
      },
    });

    // Also updating with product analytics
    await updateProductAnalytics(event);
  } catch (error) {
    console.log("Error storing user analytics: ", error);
  }
};

export const updateProductAnalytics = async (event: any) => {
  try {
    if (!event.productId) return;

    // get shopId from product if not provided in event
    let shopId = event.shopId;
    if (!shopId && event.productId) {
      const product = await prisma.products.findUnique({
        where: { id: event.productId },
        select: { shopId: true },
      });
      shopId = product?.shopId;
    }

    if (!shopId) return;

    // define update fields dynamically
    const updateFields: any = {
      lastActivityAt: new Date(),
      lastViewedAt: event.action === "product_view" ? new Date() : undefined,
      updatedAt: new Date(),
      shopId: shopId,
    };

    if (event.action === "product_view") {
      updateFields.totalViews = { increment: 1 };
      updateFields.uniqueViewers = { push: event.userId };
      updateFields.lastViewedAt = new Date();
    }

    if (event.action === "add_to_cart") {
      updateFields.totalAddToCarts = { increment: 1 };
      updateFields.cartAdders = { push: event.userId };
    }

    if (event.action === "remove_from_cart")
      updateFields.totalAddToCarts = { decrement: 1 };
    if (event.action === "add_to_wishlist") {
      updateFields.totalWishlists = { increment: 1 };
      updateFields.wishlisters = { push: event.userId };
    }
    if (event.action === "remove_from_wishlist")
      updateFields.totalWishlists = { decrement: 1 };
    if (event.action === "purchase")
      updateFields.totalPurchases = { increment: 1 };

    // update or create product analytics
    await prisma.productAnalytics.upsert({
      where: { productId: event.productId },
      update: {
        lastViewedAt: new Date(),
        ...updateFields,
      },
      create: {
        productId: event.productId,
        shopId: event.shopId || null,
        totalViews: event.action === "product_view" ? 1 : 0,
        totalAddToCarts: event.action === "add_to_cart" ? 1 : 0,
        totalWishlists: event.action === "add_to_wishlist" ? 1 : 0,
        totalPurchases: event.action === "purchase" ? 1 : 0,
        uniqueViewers: event.action === "product_view" ? [event.userId] : [],
        cartAdders: event.action === "add_to_cart" ? [event.userId] : [],
        wishlisters: event.action === "add_to_wishlist" ? [event.userId] : [],
        lastViewedAt: event.action === "product_view" ? new Date() : null,
        lastActivityAt: new Date(),
      },
    });

    // need to update the shopAnalytics for the shop owner
  } catch (error) {
    console.log("Error updating product analytics: ", error);
  }
};
