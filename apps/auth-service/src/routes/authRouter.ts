import express, { Router } from "express";
import {
  addUserAddress,
  createShop,
  createStripeConnectLink,
  deleteUserAddress,
  getSeller,
  getShopDetails,
  getUser,
  getUserAddress,
  getUserOrders,
  loginAdmin,
  loginSeller,
  loginUser,
  logOutSeller,
  logoutUser,
  refreshToken,
  registerSeller,
  resetUserPassword,
  updatedPassword,
  updateSellerProfile,
  updateShop,
  userForgotPassword,
  UserRegistration,
  verifyForgotPassword,
  verifySeller,
  verifyUser,
} from "../controllers/authController";
import isAuthenticated from "../../../../packages/middleware/isAuthenticated";
import { isSeller } from "../../../../packages/middleware/authorizeRoles";

const router: Router = express.Router();

router.post("/register", UserRegistration);
router.post("/verify", verifyUser);
router.post("/login", loginUser);
router.post("login-admin", loginAdmin);
router.post("/refresh-token", refreshToken);
router.get("/logged-in-user", isAuthenticated, getUser);
router.post("/logout-user", logoutUser);
router.post("/forgot-password", userForgotPassword);
router.post("/reset-password", resetUserPassword);
router.post("/verify-forgot-password", verifyForgotPassword);
router.post("/seller-registration", registerSeller);
router.post("/verify-seller", verifySeller);
router.post("/create-shop", createShop);
router.post("/create-stripe", createStripeConnectLink);
router.post("/login-seller", loginSeller);
router.post("/logout-seller", logOutSeller);
router.get("/logged-in-seller", isAuthenticated, isSeller, getSeller);
router.get("/shipping-addresses", isAuthenticated, getUserAddress);
router.post("/add-address", isAuthenticated, addUserAddress);
router.delete("/delete-address/:addressId", isAuthenticated, deleteUserAddress);
router.get("/user-orders", isAuthenticated, getUserOrders);
// from this part, its settings route
router.get("/shop-details", isAuthenticated, isSeller, getShopDetails);
router.put("/update-profile", isAuthenticated, isSeller, updateSellerProfile);
router.put("/update-shop", isAuthenticated, isSeller, updateShop);
router.put("/update-password", isAuthenticated, isSeller, updatedPassword);

export default router;
