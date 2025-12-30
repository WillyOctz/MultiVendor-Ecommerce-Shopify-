import express, { Router } from "express";
import {
  addProductsToEvent,
  createDiscountCodes,
  createEvent,
  createProduct,
  deleteAllSellerNotifications,
  deleteDiscountCode,
  deleteEvent,
  deleteProduct,
  deleteProductImage,
  deleteSellerNotification,
  fetchProducts,
  getAllEvents,
  getAllProducts,
  getCategories,
  getDiscountCodes,
  getFilteredEvents,
  getFilteredProducts,
  getFilteredShops,
  getProductDetailsBySlug,
  getSellerDashboardData,
  getSellerEvents,
  getSellerNotifications,
  getShopAnalytics,
  getStripeAccount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  restoreProduct,
  searchProducts,
  topShops,
  updateEvents,
  uploadProductImage,
} from "../controllers/product.controller";
import isAuthenticated from "../../../../packages/middleware/isAuthenticated";
import { isSeller } from "../../../../packages/middleware/authorizeRoles";

const router: Router = express.Router();

router.get("/get-categories", getCategories);
router.post("/create-discount-codes", isAuthenticated, createDiscountCodes);
router.get("/get-discount-codes", isAuthenticated, getDiscountCodes);
router.delete(
  "/delete-discount-codes/:id",
  isAuthenticated,
  deleteDiscountCode
);
router.post("/upload-product-image", isAuthenticated, uploadProductImage);
router.delete("/delete-product-image", isAuthenticated, deleteProductImage);
router.post("/create-product", isAuthenticated, createProduct);
router.get("/get-shop-products", isAuthenticated, fetchProducts);
router.delete("/delete-product/:productId", isAuthenticated, deleteProduct);
router.put("/restore-product/:productId", isAuthenticated, restoreProduct);
router.get("/get-stripe-account", isAuthenticated, isSeller, getStripeAccount);
router.get("/get-all-products", getAllProducts);
router.get("/get-all-events", getAllEvents);
router.get("/get-product/:slug", getProductDetailsBySlug);
router.get("/get-filtered-products", getFilteredProducts);
router.get("/get-filtered-offers", getFilteredEvents);
router.get("/get-filtered-shops", getFilteredShops);
router.get("/search-products", searchProducts);
router.get("/top-shops", topShops);
router.post("/create-events", isAuthenticated, isSeller, createEvent);
router.get("/seller-events", isAuthenticated, isSeller, getSellerEvents);
router.put("/update/:eventId", isAuthenticated, isSeller, updateEvents);
router.delete("/delete/:eventId", isAuthenticated, isSeller, deleteEvent);
router.post("/:eventId/add-products", isAuthenticated, isSeller, addProductsToEvent);
router.get("/shop-analytics", isAuthenticated, isSeller, getShopAnalytics)
router.get("/seller-dashboard-data", isAuthenticated, isSeller, getSellerDashboardData);
// seller notifications
router.get("/seller-notifications", isAuthenticated, isSeller, getSellerNotifications);
router.put("/:id/read", isAuthenticated, isSeller, markNotificationAsRead);
router.put("/mark-all-read", isAuthenticated, isSeller, markAllNotificationsAsRead);
router.delete("/delete-seller-notification/:id", isAuthenticated, isSeller, deleteSellerNotification);
router.delete("/delete-all-seller-notifications", isAuthenticated, isSeller, deleteAllSellerNotifications);

export default router;
