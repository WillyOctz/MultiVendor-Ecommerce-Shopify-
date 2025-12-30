import { NextFunction, Request, Response } from "express";
import {
  checkOtpRestrictions,
  handleForgotPassword,
  sendOtp,
  trackOtpRequests,
  validateRegistrationData,
  verifyForgotPasswordOTP,
  verifyOtp,
} from "../utils/authHelper";
import prisma from "../../../../packages/libs/prisma";
import bcrypt from "bcryptjs";
import {
  AuthError,
  NotFoundError,
  ValidationError,
} from "../../../../packages/handler";
import jwt, { JsonWebTokenError } from "jsonwebtoken";
import { setCookie } from "../utils/cookies/setCookie";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil",
});

// Register a new user
export const UserRegistration = async (
  req: Request,
  res: Response,
  Next: NextFunction
) => {
  try {
    validateRegistrationData(req.body, "user");
    const { name, email, password } = req.body;

    const existingUser = await prisma.users.findUnique({ where: { email } });

    if (existingUser) {
      return Next(new ValidationError("User with this email already exists"));
    }

    await checkOtpRestrictions(email, Next);
    await trackOtpRequests(email, Next);
    await sendOtp(name, email, "user-activation-mail");

    res.status(200).json({
      message: "OTP has been sent to your email. Please verify your account.",
    });
  } catch (error) {
    return Next(error);
  }
};

// verify user registration
export const verifyUser = async (
  req: Request,
  res: Response,
  Next: NextFunction
) => {
  try {
    const { name, email, otp, password } = req.body;
    if (!name || !email || !otp || !password) {
      return Next(new ValidationError("Email, OTP, and password are required"));
    }

    const existingUser = await prisma.users.findUnique({ where: { email } });
    if (existingUser) {
      return Next(new ValidationError("User already exists with this email"));
    }

    await verifyOtp(email, otp, Next);
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
      data: { name, email, password: hashedPassword },
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (error) {
    return Next(error);
  }
};

// login user after verify registration
export const loginUser = async (
  req: Request,
  res: Response,
  Next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return Next(new ValidationError("Email and password are required"));
    }

    const user = await prisma.users.findUnique({ where: { email } });

    if (!user) {
      return Next(new AuthError("User doesn't exists!"));
    }

    // verifying password
    const isMatch = await bcrypt.compare(password, user.password!);
    if (!isMatch) {
      return Next(new AuthError("Invalid email or password"));
    }

    // erase seller token (if trying to loggedd in as user) {which if: the client has both user and seller account}
    res.clearCookie("seller-access-token");
    res.clearCookie("seller-refresh-token");

    // Generate access and refresh token
    const accessToken = jwt.sign(
      { id: user.id, role: "user" },
      process.env.ACCESS_TOKEN_SECRET as string,
      {
        expiresIn: "15m",
      }
    );

    const refreshToken = jwt.sign(
      { id: user.id, role: "user" },
      process.env.REFRESH_TOKEN_SECRET as string,
      {
        expiresIn: "7d",
      }
    );

    // store the refresh and access token in an httpOnly secure cookie
    setCookie(res, "refresh_token", refreshToken);
    setCookie(res, "access_token", accessToken);

    res.status(201).json({
      message: "Login Successful!",
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    return Next(error);
  }
};

// login admin
export const loginAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ValidationError("Email and password are required!"));
    }

    const user = await prisma.users.findUnique({ where: { email } });

    if (!user) return next(new AuthError("User doesn't exists!"));

    // verfiy password
    const isMatch = await bcrypt.compare(password, user.password!);
    if (!isMatch) {
      return next(new AuthError("Invalid email or password"));
    }

    const isAdmin = user.role === "Admin";

    if (!isAdmin) {
      return next(new AuthError("Invalid Access!"));
    }

    res.clearCookie("seller-access-token");
    res.clearCookie("seller-refresh-token");

    // Generate access and refresh token
    const accessToken = jwt.sign(
      { id: user.id, role: "Admin" },
      process.env.ACCESS_TOKEN_SECRET as string,
      {
        expiresIn: "15m",
      }
    );

    const refreshToken = jwt.sign(
      { id: user.id, role: "Admin" },
      process.env.REFRESH_TOKEN_SECRET as string,
      {
        expiresIn: "7d",
      }
    );

    // store the refresh and access token in an httpOnly secure cookie
    setCookie(res, "refresh_token", refreshToken);
    setCookie(res, "access_token", accessToken);

    res.status(200).json({
      message: "Login Successfull!",
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    next(error);
  }
};

// logout user
export const logoutUser = async (
  req: Request,
  res: Response,
  Next: NextFunction
) => {
  try {
    // clear the user cookies
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");

    // Optional: also clear any seller cookies if they exist (for safety)
    res.clearCookie("seller-access-token");
    res.clearCookie("seller-refresh-token");

    res.status(200).json({
      success: true,
      message: "Logged out successfully!",
    });
  } catch (error) {
    Next(error);
  }
};

// refresh token user/seller
export const refreshToken = async (
  req: any,
  res: Response,
  Next: NextFunction
) => {
  try {
    const refreshToken =
      req.cookies["refresh_token"] ||
      req.cookies["seller-refresh-token"] ||
      req.headers.authorization?.split(" ")[1];

    if (!refreshToken) {
      return new ValidationError("Unauthorized! No Refresh token.");
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET as string
    ) as { id: string; role: string };

    if (!decoded || !decoded.id || !decoded.role) {
      return new JsonWebTokenError("Forbidden! Invalid refresh token.");
    }

    let account;
    if (decoded.role === "user") {
      const account = await prisma.users.findUnique({
        where: { id: decoded.id },
      });
    } else if (decoded.role === "seller") {
      account = await prisma.sellers.findUnique({
        where: { id: decoded.id },
        include: { shop: true },
      });
    }

    if (!account) {
      return new AuthError("Forbidden! User/Seller not found");
    }

    const newAccessToken = jwt.sign(
      { id: decoded.id, role: decoded.role },
      process.env.ACCESS_TOKEN_SECRET as string,
      { expiresIn: "15m" }
    );

    if (decoded.role === "user") {
      setCookie(res, "access_token", newAccessToken);
    } else if (decoded.role === "seller") {
      setCookie(res, "seller-access-token", newAccessToken);
    }

    req.role = decoded.role;

    return res.status(201).json({ success: true });
  } catch (error) {
    return Next(error);
  }
};

// get logged in user
export const getUser = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    res.status(201).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// user forgot password
export const userForgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await handleForgotPassword(req, res, next, "user");
};

// Verify forgot password OTP
export const verifyForgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await verifyForgotPasswordOTP(req, res, next);
};

// Reset user password
export const resetUserPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return next(new ValidationError("Email and new password are required!"));
    }

    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) {
      return next(new ValidationError("User not found!"));
    }

    // compare new password with the existing one
    const isSamePassword = await bcrypt.compare(newPassword, user.password!);

    if (isSamePassword) {
      return next(
        new ValidationError(
          "New password cannot be the same as the old password!"
        )
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.users.update({
      where: { email },
      data: { password: hashedPassword },
    });

    res.status(200).json({
      message: "password reset successfully!",
    });
  } catch (error) {}
};

// Register a new seller
export const registerSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    validateRegistrationData(req.body, "seller");
    const { name, email } = req.body;

    const existingSeller = await prisma.sellers.findUnique({
      where: { email },
    });

    if (existingSeller) {
      throw new ValidationError("Seller already exists with this email!");
    }

    await checkOtpRestrictions(email, next);
    await trackOtpRequests(email, next);
    await sendOtp(name, email, "seller-activation");

    res.status(200).json({
      message: "OTP sent to email. Please verify your account",
    });
  } catch (error) {
    next(error);
  }
};

// verify seller with OTP
export const verifySeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, otp, password, name, phone_number, country } = req.body;

    if (!email || !otp || !password || !name || !phone_number || !country) {
      return next(new ValidationError("All fields are required!"));
    }

    const existingSeller = await prisma.sellers.findUnique({
      where: { email },
    });

    if (existingSeller) {
      return next(
        new ValidationError("Seller already exists with this email!")
      );
    }

    await verifyOtp(email, otp, next);
    const hashedPassword = await bcrypt.hash(password, 10);

    const seller = await prisma.sellers.create({
      data: {
        name,
        email,
        password: hashedPassword,
        country,
        phone_number,
      },
    });
    res
      .status(201)
      .json({ seller, message: "Seller registered successfully!" });
  } catch (error) {
    next(error);
  }
};

// create a new shop
export const createShop = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, bio, address, opening_hours, website, category, sellerId } =
      req.body;

    if (!name || !bio || !address || !sellerId || !opening_hours || !category) {
      return next(new ValidationError("All fields are required!"));
    }

    const shopData: any = {
      name,
      bio,
      address,
      opening_hours,
      category,
      sellerId,
    };

    if (website && website.trim() != "") {
      shopData.website = website;
    }

    const shop = await prisma.shops.create({
      data: shopData,
    });
    res.status(201).json({
      success: true,
      shop,
    });
  } catch (error) {
    next(error);
  }
};

// Create stripe connect account link
export const createStripeConnectLink = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { sellerId } = req.body;

    if (!sellerId) {
      return next(new ValidationError("Seller ID is Required!"));
    }

    const seller = await prisma.sellers.findUnique({
      where: {
        id: sellerId,
      },
    });

    if (!seller) {
      return next(new ValidationError("Seller is not available with this id!"));
    }

    const account = await stripe.accounts.create({
      type: "express",
      email: seller?.email,
      country: "US",
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    });

    await prisma.sellers.update({
      where: {
        id: sellerId,
      },
      data: {
        stripeId: account.id,
      },
    });

    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `http://localhost:3000/success`,
      return_url: `http://localhost:3000/success`,
      type: "account_onboarding",
    });

    res.json({ url: accountLink.url });
  } catch (error) {
    next(error);
  }
};

// seller login controller
export const loginSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ValidationError("Email and password are required!"));
    }

    const seller = await prisma.sellers.findUnique({ where: { email } });
    if (!seller) {
      return next(new ValidationError("Invalid email or password!"));
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, seller.password!);
    if (!isMatch) {
      return next(new ValidationError("Invalid password!"));
    }

    // clear cookies of user before getting seller access and refresh token
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");

    // Generate access token and refresh token
    const accessToken = jwt.sign(
      { id: seller.id, role: "seller" },
      process.env.ACCESS_TOKEN_SECRET as string,
      { expiresIn: "15m" }
    );
    const refreshToken = jwt.sign(
      { id: seller.id, role: "seller" },
      process.env.REFRESH_TOKEN_SECRET as string,
      { expiresIn: "7d" }
    );

    // store refresh token and access token
    setCookie(res, "seller-refresh-token", refreshToken);
    setCookie(res, "seller-access-token", accessToken);

    res.status(200).json({
      message: "Login successfuly!",
      seller: { id: seller.id, email: seller.email, name: seller.name },
    });
  } catch (error) {
    next(error);
  }
};

// seller logout controller
export const logOutSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Clear seller cookies
    res.clearCookie("seller-access-token");
    res.clearCookie("seller-refresh-token");

    // Optional: Also clear user cookies if they exist (for safety)
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");

    res.status(200).json({
      success: true,
      message: "Logged out successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// get logged in seller
export const getSeller = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const seller = req.seller;
    res.status(201).json({
      success: true,
      seller,
    });
  } catch (error) {
    next(error);
  }
};

// add new address
export const addUserAddress = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;
    const { label, name, street, city, zip, country, isDefault } = req.body;

    if (!label || !name || !street || !city || !zip || !country) {
      return next(new ValidationError("All fields are required!"));
    }

    if (isDefault) {
      await prisma.addresses.updateMany({
        where: {
          userId,
          isDefault: true,
        },
        data: {
          isDefault: false,
        },
      });
    }

    const newAddress = await prisma.addresses.create({
      data: {
        userId,
        label,
        name,
        street,
        city,
        zip,
        country,
        isDefault,
      },
    });

    res.status(201).json({
      success: true,
      address: newAddress,
    });
  } catch (error) {
    next(error);
  }
};

// delete user address
export const deleteUserAddress = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;
    const { addressId } = req.params;

    if (!addressId) {
      return next(new ValidationError("Address ID is required!"));
    }

    const existingAddress = await prisma.addresses.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!existingAddress) {
      return next(new NotFoundError("Address not found or unauthorized"));
    }

    await prisma.addresses.delete({
      where: {
        id: addressId,
      },
    });

    res.status(200).json({
      success: true,
      message: "Address deleted successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// get user addresses
export const getUserAddress = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;

    const addresses = await prisma.addresses.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    next(error);
  }
};

// get the user orders
export const getUserOrders = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user.id;

    const orders = await prisma.orders.findMany({
      where: {
        userId,
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                images: true,
              },
            },
          },
        },
        shop: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// update user password
export const updateUserPassword = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return next(new ValidationError("All fields are required"));
    }

    if (newPassword !== confirmPassword) {
      return next(new ValidationError("new passwords do not match"));
    }

    if (currentPassword === newPassword) {
      return next(
        new ValidationError(
          "New password cannot be the same as the current password"
        )
      );
    }

    const user = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user || !user.password) {
      return next(new AuthError("user not found or password not set"));
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordCorrect) {
      return next(new AuthError("current password is incorrect"));
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.users.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    res.status(200).json({ message: "password updated successfully!" });
  } catch (error) {
    next(error);
  }
};

// beyond this part is settings controller, haven't been able to create settings service due to crash over memory

// update seller profile
export const updateSellerProfile = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, name, phone_number, country } = req.body;
    const sellerId = req.seller.id;

    if (!name || !email) {
      return next(new ValidationError("Name and Email are required!"));
    }

    // checking seller email is already taken by another seller
    const existingSeller = await prisma.sellers.findFirst({
      where: {
        email,
        id: { not: sellerId },
      },
    });

    if (existingSeller) {
      return next(new ValidationError("Email is already taken!"));
    }

    const updatedSeller = await prisma.sellers.update({
      where: { id: sellerId },
      data: {
        name,
        email,
        phone_number,
        country,
      },
    });

    res.status(200).json({
      success: true,
      message: "Profile updated succesfully!",
      seller: {
        id: updatedSeller.id,
        name: updatedSeller.name,
        email: updatedSeller.email,
        phone_number: updatedSeller.phone_number,
        country: updatedSeller.country,
      },
    });
  } catch (error) {
    next(error);
  }
};

// update shop settings
export const updateShop = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, bio, address, opening_hours, website, category } = req.body;
    const sellerId = req.seller.id;

    if (!name || !address || !category) {
      return next(
        new ValidationError("Name, address and category is required!")
      );
    }

    const shop = await prisma.shops.findUnique({
      where: { sellerId },
    });

    if (!shop) {
      return next(new ValidationError("Shop not found"));
    }

    const updatedShop = await prisma.shops.update({
      where: { sellerId },
      data: {
        name,
        bio,
        address,
        opening_hours,
        website,
        category,
      },
    });

    res.status(200).json({
      success: true,
      message: "Shop settings updated succesfully!",
      shop: updatedShop,
    });
  } catch (error) {
    next(error);
  }
};

// update seller password
export const updatedPassword = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const sellerId = req.seller.id;

    if (!currentPassword || !newPassword) {
      return next(
        new ValidationError("Current password and new password are required!")
      );
    }

    if (newPassword.length < 6) {
      return next(
        new ValidationError("New password must be at least 6 characters long")
      );
    }

    const seller = await prisma.sellers.findUnique({
      where: { id: sellerId },
      select: { password: true },
    });

    if (!seller) {
      return next(new ValidationError("Seller not found"));
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      seller.password!
    );

    if (!isCurrentPasswordValid) {
      return next(new AuthError("Current password is incorrect"));
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await prisma.sellers.update({
      where: { id: sellerId },
      data: { password: hashedNewPassword },
    });

    res.status(200).json({
      success: true,
      message: "Password updated successfully!",
    });
  } catch (error) {
    next(error);
  }
};

// get shop details
export const getShopDetails = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.seller.id;

    const shop = await prisma.shops.findUnique({
      where: { sellerId },
      include: {
        sellers: {
          select: {
            id: true,
            name: true,
            email: true,
            phone_number: true,
            country: true,
          },
        },
      },
    });

    if (!shop) {
      return next(new ValidationError("Shop not found"));
    }

    res.status(200).json({
      success: true,
      shop,
    });
  } catch (error) {
    next(error);
  }
};
