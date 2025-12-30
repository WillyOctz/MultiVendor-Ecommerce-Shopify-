import { NextFunction, Request, Response } from "express";
import prisma from "../../../../packages/libs/prisma";
import { ValidationError } from "../../../../packages/handler";
import { imagekit } from "../../../../packages/libs/imagekit";
import { Prisma } from "@prisma/client";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil",
});

// get product categories and subcategories
export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const config = await prisma.site_config.findFirst();

    if (!config) {
      return res.status(404).json({ message: "Categories not found" });
    }

    return res.status(200).json({
      categories: config.categories,
      subCategories: config.subCategories,
    });
  } catch (error) {
    next(error);
  }
};

// create discount codes
export const createDiscountCodes = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { public_name, discountType, discountValue, discountCode } = req.body;

    const isDiscountCodeExist = await prisma.discount_codes.findUnique({
      where: {
        discountCode,
      },
    });

    if (isDiscountCodeExist) {
      return next(
        new ValidationError(
          "Discount code already available. Please choose a different code."
        )
      );
    }

    const discount_code = await prisma.discount_codes.create({
      data: {
        public_name,
        discountCode,
        discountType,
        discountValue: parseFloat(discountValue),
        sellerId: req.seller.id,
      },
    });

    res.status(201).json({ success: true, discount_code });
  } catch (error) {
    next(error);
  }
};

// get discount codes
export const getDiscountCodes = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const discount_codes = await prisma.discount_codes.findMany({
      where: {
        sellerId: req.seller.id,
      },
    });

    res.status(201).json({ success: true, discount_codes });
  } catch (error) {
    next(error);
  }
};

// delete discount code
export const deleteDiscountCode = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const sellerId = req.seller?.id;

    const discountCode = await prisma.discount_codes.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });

    if (!discountCode) {
      return next(new ValidationError("Discount code not found!"));
    }

    if (discountCode.sellerId != sellerId) {
      return next(new ValidationError("Unauthorized action!"));
    }

    await prisma.discount_codes.delete({ where: { id } });

    res
      .status(200)
      .json({ success: true, message: "Discount code deleted successfully." });
  } catch (error) {
    next(error);
  }
};

// add product image / upload product image
export const uploadProductImage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { fileImageName } = req.body;

    console.log("Received file data:", fileImageName?.substring(0, 50) + "...");

    const response = await imagekit.upload({
      file: fileImageName,
      fileName: `product-${Date.now()}.jpg`,
      folder: "/products",
    });

    res.status(201).json({
      file_url: response.url,
      fileId: response.fileId,
    });
  } catch (error) {
    console.error("ImageKit Upload Error:", error);
    next(error);
  }
};

// delete product image
export const deleteProductImage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { fileId } = req.body;

    const response = await imagekit.deleteFile(fileId);

    res.status(201).json({
      success: true,
      response,
    });
  } catch (error) {
    next(error);
  }
};

// create product
export const createProduct = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      title,
      short_description,
      detailed_description,
      warranty,
      custom_specifications,
      slug,
      tags,
      cash_on_delivery,
      brand,
      video_url,
      category,
      colors = [],
      sizes = [],
      discountCodes = [],
      stock,
      sale_price,
      regular_price,
      subCategory,
      customProperties = {},
      images = [],
    } = req.body;

    if (
      !title ||
      !short_description ||
      !detailed_description ||
      !slug ||
      !brand ||
      !category ||
      !subCategory ||
      !stock ||
      !sale_price ||
      !regular_price ||
      !images ||
      !tags
    ) {
      return next(new ValidationError("Please fill all required fields!"));
    }

    if (!req.seller.id) {
      return next(new ValidationError("Unauthorized action!"));
    }

    const slugChecking = await prisma.products.findUnique({
      where: {
        slug,
      },
    });

    if (slugChecking) {
      return next(
        new ValidationError("Slug already exist! Please use a different slug!")
      );
    }

    const newProduct = await prisma.products.create({
      data: {
        title,
        short_description,
        detailed_description,
        warranty,
        cashOnDelivery: cash_on_delivery,
        slug,
        shopId: req.seller?.shop?.id!,
        tags: Array.isArray(tags) ? tags : tags.split(","),
        brand,
        video_url,
        category,
        subCategory,
        colors: colors || [],
        discount_codes: discountCodes?.map((codeId: string) => codeId) || [],
        sizes: sizes || [],
        stock: parseInt(stock),
        sale_price: parseFloat(sale_price),
        regular_price: parseFloat(regular_price),
        custom_properties: customProperties || {},
        custom_specifications: custom_specifications || {},
        images: {
          create: images
            .filter((img: any) => img && img.fileId && img.file_url)
            .map((img: any) => ({
              file_id: img.fileId,
              url: img.file_url,
            })),
        },
      },
      include: { images: true },
    });

    res.status(201).json({
      success: true,
      newProduct,
    });
  } catch (error) {
    next(error);
  }
};

// fetch all products for seller
export const fetchProducts = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const products = await prisma.products.findMany({
      where: {
        shopId: req?.seller?.shop?.id,
      },
      include: {
        images: true,
      },
    });

    res.status(201).json({
      success: true,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// delete product
export const deleteProduct = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;
    const sellerId = req.seller?.shop?.id;

    const product = await prisma.products.findUnique({
      where: { id: productId },
      select: { id: true, shopId: true, isDeleted: true },
    });

    if (!product) {
      return next(new ValidationError("Product not found!"));
    }

    if (product.shopId != sellerId) {
      return next(new ValidationError("Unauthorized Action!"));
    }

    if (product.isDeleted) {
      return next(new ValidationError("Product is already deleted"));
    }

    const deletedProduct = await prisma.products.update({
      where: { id: productId },
      data: {
        isDeleted: true,
        deletedAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return res.status(200).json({
      message: "Product is scheduled for deletion in 24 hours.",
      deletedAt: deletedProduct.deletedAt,
    });
  } catch (error) {
    return next(error);
  }
};

// restore product
export const restoreProduct = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;

    const sellerId = req.seller?.shop?.id;

    const product = await prisma.products.findUnique({
      where: { id: productId },
      select: { id: true, shopId: true, isDeleted: true },
    });

    if (!product) {
      return next(new ValidationError("Product not found"));
    }

    if (product.shopId != sellerId) {
      return next(new ValidationError("Unauthorized action"));
    }

    if (!product.isDeleted) {
      return res
        .status(400)
        .json({ message: "Product is not in deleted state" });
    }

    await prisma.products.update({
      where: { id: productId },
      data: { isDeleted: false, deletedAt: null },
    });

    return res.status(200).json({ message: "Product successfully restored!" });
  } catch (error) {
    return res.status(500).json({ message: "Error restoring product", error });
  }
};

// get seller stripe information
export const getStripeAccount = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.seller?.id;

    if (!sellerId) {
      return next(new ValidationError("Unauthorized action"));
    }

    const seller = await prisma.sellers.findUnique({
      where: { id: sellerId },
      select: {
        stripeId: true,
        email: true,
        name: true,
      },
    });

    if (!seller) {
      return next(new ValidationError("Seller not found!"));
    }

    if (!seller.stripeId) {
      return res.status(200).json({
        success: true,
        hasStripeAccount: false,
        message: "No Stripe account connected.",
      });
    }

    // get Stripe account details using Stripe API
    try {
      const stripeAccount = await stripe.accounts.retrieve(seller.stripeId);

      res.status(200).json({
        success: true,
        hasStripeAccount: true,
        stripeAccount: {
          id: stripeAccount.id,
          email: stripeAccount.email,
          business_type: stripeAccount.business_type,
          charges_enabled: stripeAccount.charges_enabled,
          payouts_enabled: stripeAccount.payouts_enabled,
          requirements: stripeAccount.requirements,
          details_submitted: stripeAccount.details_submitted,
          country: stripeAccount.country,
          default_currency: stripeAccount.default_currency,
        },
      });
    } catch (stripeError) {
      // If stripe account doesn't exist or is invalid
      if (stripeError instanceof Stripe.errors.StripeError) {
        return res.status(200).json({
          success: true,
          hasStripeAccount: false,
          message: "Stripe account not found or invalid.",
        });
      }
    }
  } catch (error) {
    next(error);
  }
};

// get all products for user
export const getAllProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const type = req.query.type;

    const baseFilter = {
      /*OR: [
        {
          AND: [
            { starting_date: null},
            { ending_date: null}
          ]
        },
      ],*/
    };

    const orderBy: Prisma.productsOrderByWithRelationInput =
      type === "latest"
        ? { createdAt: "desc" as Prisma.SortOrder }
        : { totalSales: "desc" as Prisma.SortOrder };

    const [products, total, top10Products] = await Promise.all([
      prisma.products.findMany({
        skip,
        take: limit,
        include: {
          images: true,
          Shop: true,
        },
        where: baseFilter,
        orderBy: {
          totalSales: "desc",
        },
      }),

      prisma.products.count({ where: baseFilter }),
      prisma.products.findMany({
        take: 10,
        where: baseFilter,
        orderBy,
      }),
    ]);

    res.status(200).json({
      products,
      top10By: type === "latest" ? "latest" : "topSales",
      top10Products,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// get product details by slug
export const getProductDetailsBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const product = await prisma.products.findUnique({
      where: {
        slug: req.params.slug!,
      },
      include: {
        images: true,
        Shop: true,
      },
    });

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// get filtered products
export const getFilteredProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      priceRange = [0, 10000],
      categories = [],
      colors = [],
      sizes = [],
      page = 1,
      limit = 12,
    } = req.query;

    const parsedPriceRange =
      typeof priceRange === "string"
        ? priceRange.split(",").map(Number)
        : [0, 10000];
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    const skip = (parsedPage - 1) * parsedLimit;

    const filters: Record<string, any> = {
      sale_price: {
        gte: parsedPriceRange[0],
        lte: parsedPriceRange[1],
      },
      /*OR: [
        { starting_date: null },
        { starting_date: { not: { equals: null } } }, 
      ],*/
    };

    if (categories && (categories as string[]).length > 0) {
      filters.category = {
        in: Array.isArray(categories)
          ? categories
          : String(categories).split(","),
      };
    }

    if (colors && (colors as string[]).length > 0) {
      filters.colors = {
        hasSome: Array.isArray(colors) ? colors : [colors],
      };
    }

    if (sizes && (sizes as string[]).length > 0) {
      filters.sizes = {
        hasSome: Array.isArray(sizes) ? sizes : [sizes],
      };
    }

    const [products, total] = await Promise.all([
      prisma.products.findMany({
        where: filters,
        skip,
        take: parsedLimit,
        include: {
          images: true,
          Shop: true,
        },
      }),
      prisma.products.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(total / parsedLimit);

    res.json({
      products,
      pagination: {
        total,
        page: parsedPage,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// get filtered offers
export const getFilteredEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      priceRange = [0, 10000],
      categories = [],
      colors = [],
      sizes = [],
      page = 1,
      limit = 12,
    } = req.query;

    const parsedPriceRange =
      typeof priceRange === "string"
        ? priceRange.split(",").map(Number)
        : [0, 10000];
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    const skip = (parsedPage - 1) * parsedLimit;

    const filters: Record<string, any> = {
      sale_price: {
        gte: parsedPriceRange[0],
        lte: parsedPriceRange[1],
      },
      OR: [
        {
          discount_codes: {
            isEmpty: false,
          },
        },
        {
          AND: [
            { sale_price: { lt: prisma.products.fields.regular_price } },
            { regular_price: { not: 0 } },
          ],
        },
      ],
    };

    if (categories && (categories as string[]).length > 0) {
      filters.category = {
        in: Array.isArray(categories)
          ? categories
          : String(categories).split(","),
      };
    }

    if (colors && (colors as string[]).length > 0) {
      filters.colors = {
        hasSome: Array.isArray(colors) ? colors : [colors],
      };
    }

    if (sizes && (sizes as string[]).length > 0) {
      filters.sizes = {
        hasSome: Array.isArray(sizes) ? sizes : [sizes],
      };
    }

    const [products, total] = await Promise.all([
      prisma.products.findMany({
        where: filters,
        skip,
        take: parsedLimit,
        include: {
          images: true,
          Shop: true,
        },
      }),
      prisma.products.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(total / parsedLimit);

    res.json({
      products,
      pagination: {
        total,
        page: parsedPage,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// get all events
export const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const baseFilter = {
      AND: [{ starting_date: { not: null } }, { ending_date: { not: null } }],
    };

    const [events, total, top10BySales] = await Promise.all([
      prisma.products.findMany({
        skip,
        take: limit,
        where: baseFilter,
        include: {
          images: true,
          Shop: true,
        },
        orderBy: {
          totalSales: "desc",
        },
      }),
      prisma.products.count({ where: baseFilter }),
      prisma.products.findMany({
        where: baseFilter,
        take: 10,
        orderBy: {
          totalSales: "desc",
        },
      }),
    ]);

    res.status(200).json({
      events,
      top10BySales,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
};

// get filtered shops
export const getFilteredShops = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { categories = [], countries = [], page = 1, limit = 12 } = req.query;

    const parsedPage = Number(page);
    const parsedLimit = Number(limit);
    const skip = (parsedPage - 1) * parsedLimit;

    const filters: Record<string, any> = {};

    if (categories && String(categories).length > 0) {
      filters.category = {
        in: Array.isArray(categories)
          ? categories
          : String(categories).split(","),
      };
    }

    if (countries && String(countries).length > 0) {
      filters.country = {
        in: Array.isArray(countries) ? countries : String(countries).split(","),
      };
    }

    const [shops, total] = await Promise.all([
      prisma.shops.findMany({
        where: filters,
        skip,
        take: parsedLimit,
        include: {
          sellers: true,
          followers: true,
          products: true,
        },
      }),
      prisma.shops.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(total / parsedLimit);

    res.json({
      shops,
      pagination: {
        total,
        page: parsedPage,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// search products
export const searchProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = req.query.q as string;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ message: "Search query cannot be empty." });
    }

    const products = await prisma.products.findMany({
      where: {
        OR: [
          {
            title: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            short_description: {
              contains: query,
              mode: "insensitive",
            },
          },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
      },
      take: 10,
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({ products });
  } catch (error) {
    next(error);
  }
};

// top shops
export const topShops = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // aggregate total sales by shop from orders
    const topShopsData = await prisma.orders.groupBy({
      by: ["shopId"],
      _sum: {
        total: true,
      },
      orderBy: {
        _sum: {
          total: "desc",
        },
      },
      take: 10,
    });

    // Fetch the corresponding shop details
    const shopIds = topShopsData.map((item) => item.shopId);

    const shops = await prisma.shops.findMany({
      where: {
        id: {
          in: shopIds,
        },
      },
      select: {
        id: true,
        name: true,
        avatar: true,
        coverBanner: true,
        address: true,
        ratings: true,
        followers: true,
        category: true,
      },
    });

    // Merge sales with shop data
    const enrichedShops = shops.map((shop) => {
      const salesData = topShopsData.find((s) => s.shopId === shop.id);
      return {
        ...shop,
        totalSales: salesData?._sum.total ?? 0,
      };
    });

    const top10Shops = enrichedShops
      .sort((a, b) => b.totalSales - a.totalSales)
      .slice(0, 10);

    return res.status(200).json({ shops: top10Shops });
  } catch (error) {
    console.error("Error fetching top shops: ", error);
    next(error);
  }
};

// create a new event
export const createEvent = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      title,
      description,
      banner,
      startDate,
      endDate,
      discountType,
      discountValue,
      featured,
      productIds = [],
      eventPrices = {},
    } = req.body;

    if (!title || !description || !startDate || !endDate) {
      return next(
        new ValidationError(
          "Title, Description, Start date and End date are required!"
        )
      );
    }

    if (!req.seller?.id) {
      return next(new ValidationError("Unauthorized action!"));
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return next(new ValidationError("End date must be after start date!"));
    }

    if (start < new Date()) {
      return next(new ValidationError("Start date cannot be in the past!"));
    }

    // verify all products belong to the seller's shop
    if (productIds.length > 0) {
      const sellerProducts = await prisma.products.findMany({
        where: {
          id: { in: productIds },
          shopId: req.seller.shop?.id,
        },
        select: { id: true },
      });

      if (sellerProducts.length != productIds.length) {
        return next(
          new ValidationError("Some products don't belong to your shop!")
        );
      }
    }

    // Create the event
    const event = await prisma.events.create({
      data: {
        title,
        description,
        banner,
        startDate: start,
        endDate: end,
        discountType,
        discountValue: discountValue ? parseFloat(discountValue) : null,
        featured: featured || false,
        shopId: req.seller.shop?.id!,
        eventProducts: {
          create: productIds.map((productId: string) => ({
            productId,
            eventPrice: eventPrices[productId] || null,
          })),
        },
      },
      include: {
        eventProducts: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      event,
      message: "Event created successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// get seller's event
export const getSellerEvents = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const events = await prisma.events.findMany({
      where: {
        shopId: req.seller.shop?.id,
      },
      include: {
        eventProducts: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      events,
    });
  } catch (error) {
    next(error);
  }
};

// update an event
export const updateEvents = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { eventId } = req.params;
    const updateData = req.body;

    const event = await prisma.events.findFirst({
      where: {
        id: eventId,
        shopId: req.seller.shop?.id,
      },
    });

    if (!event) {
      return next(new ValidationError("Event not found or unauthorized!"));
    }

    const updatedEvent = await prisma.events.update({
      where: { id: eventId },
      data: updateData,
      include: {
        eventProducts: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      event: updatedEvent,
      message: "Event updated successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// Delete event
export const deleteEvent = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { eventId } = req.params;

    const event = await prisma.events.findFirst({
      where: {
        id: eventId,
        shopId: req.seller.shop?.id,
      },
    });

    if (!event) {
      return next(new ValidationError("Event not found or unauthorized!"));
    }

    await prisma.events.delete({
      where: { id: eventId },
    });

    res.status(200).json({
      success: true,
      message: "Event deleted successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// add products to event
export const addProductsToEvent = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { eventId } = req.params;
    const { productIds, eventPrices = {} } = req.body;

    const event = await prisma.events.findFirst({
      where: {
        id: eventId,
        shopId: req.seller.shop?.id,
      },
    });

    if (!event) {
      return next(new ValidationError("Event not found or unauthorized!"));
    }

    // verify products belong to seller
    const sellerProducts = await prisma.products.findMany({
      where: {
        id: { in: productIds },
        shopId: req.seller.shop?.id,
      },
      select: { id: true },
    });

    if (sellerProducts.length !== productIds.length) {
      return next(
        new ValidationError("Some products don't belong to your shop!")
      );
    }

    // Add products to event
    await prisma.eventProducts.createMany({
      data: productIds.map((productId: string) => ({
        eventId,
        productId,
        eventPrice: eventPrices[productId] || null,
      })),
    });

    const updatedEvent = await prisma.events.findUnique({
      where: { id: eventId },
      include: {
        eventProducts: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      event: updatedEvent,
      message: "Products added to event successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// get shop analytics
export const getShopAnalytics = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.seller.id;
    const shop = await prisma.shops.findUnique({
      where: { sellerId },
      select: { id: true },
    });

    if (!shop) {
      return next(new ValidationError("Shop not found"));
    }

    // get product analytics
    const productAnalytics = await prisma.productAnalytics.findMany({
      where: { shopId: shop.id },
      include: {
        product: {
          select: {
            title: true,
          },
        },
      },
      orderBy: { totalPurchases: "desc" },
      take: 10,
    });

    // get user analytics (for visitor distribution)
    // this part still need to be enhanced more
    const userAnalytics = await prisma.userAnalytics.findMany({
      take: 100,
    });

    res.status(200).json({
      success: true,
      productAnalytics,
      userAnalytics,
    });
  } catch (error) {
    next(error);
  }
};

// get seller dashboard data
export const getSellerDashboardData = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.seller.id;
    const shop = await prisma.shops.findUnique({
      where: { sellerId },
      select: { id: true },
    });

    if (!shop) {
      return next(new ValidationError("Shop not found"));
    }

    // get total revenue
    const revenueResult = await prisma.orders.aggregate({
      where: { shopId: shop.id },
      _sum: { total: true },
    });

    // get total orders count
    const ordersCount = await prisma.orders.count({
      where: { shopId: shop.id },
    });

    // get recent orders
    const recentOrders = await prisma.orders.findMany({
      where: { shopId: shop.id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                title: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    // get customer count (unique users who ordered from this shop)
    const customerCount = await prisma.orders.groupBy({
      by: ["userId"],
      where: { shopId: shop.id },
    });

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: revenueResult._sum.total || 0,
        totalOrders: ordersCount,
        totalCustomers: customerCount.length,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

// pass this are notifications function
// ---------------------------------------------------

// get seller notifications
export const getSellerNotifications = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.seller.id;

    const notifications = await prisma.notifications.findMany({
      where: {
        receiverId: sellerId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50, // Limit to 50 most recent notifications
    });

    res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

// Mark notification as read
export const markNotificationAsRead = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const sellerId = req.seller.id;

    const notification = await prisma.notifications.findFirst({
      where: {
        id,
        receiverId: sellerId,
      },
    });

    if (!notification) {
      return next(new ValidationError("Notification not found!"));
    }

    await prisma.notifications.update({
      where: { id },
      data: { isRead: true },
    });

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
    });
  } catch (error) {
    next(error);
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.seller.id;

    await prisma.notifications.updateMany({
      where: {
        receiverId: sellerId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    next(error);
  }
};

// creating seller notification utility function
export const createSellerNotification = async (
  sellerId: string,
  title: string,
  message: string,
  type: "Order" | "System" | "Promotion" | "Alert" = "System",
  redirect_link?: string,
  priority: "Low" | "Medium" | "High" | "Urgent" = "Medium"
) => {
  try {
    const notification = await prisma.notifications.create({
      data: {
        title,
        message,
        type,
        redirect_link,
        priority,
        creatorId: sellerId,
        receiverId: sellerId,
      },
    });
    return notification;
  } catch (error) {
    console.error("Error creating seller notification: ", error);
    return null;
  }
};

// Delete seller notification
export const deleteSellerNotification = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const sellerId = req.seller.id;

    const notification = await prisma.notifications.findFirst({
      where: {
        id,
        receiverId: sellerId,
      },
    });

    if (!notification) {
      return next(new ValidationError("Notification not found!"));
    }

    await prisma.notifications.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// Delete all seller notifications
export const deleteAllSellerNotifications = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.seller.id;

    await prisma.notifications.deleteMany({
      where: {
        receiverId: sellerId,
      },
    });

    res.status(200).json({
      success: true,
      message: "All notifications deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
