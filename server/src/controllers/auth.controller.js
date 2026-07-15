import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { cookieOptions } from "../utils/tokens.js";
import * as authService from "../services/auth.service.js";

const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days
const ACCESS_COOKIE_MAX_AGE = 15 * 60 * 1000; // 15 min

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_COOKIE_MAX_AGE,
  });
  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });
};

export const signup = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user: user.toSafeObject() },
        "Account created. Please check your email to verify your account."
      )
    );
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmailToken(req.body.token);
  return res
    .status(200)
    .json(new ApiResponse(200, { user: user.toSafeObject() }, "Email verified successfully"));
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.authenticateUser(req.body);
  setAuthCookies(res, accessToken, refreshToken);

  return res.status(200).json(
    new ApiResponse(
      200,
      { user: user.toSafeObject(), accessToken },
      "Logged in successfully"
    )
  );
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.refreshToken || req.body.refreshToken;
  if (!incomingToken) throw ApiError.unauthorized("Refresh token missing");

  const { verifyRefreshToken } = await import("../utils/tokens.js");
  let decoded;
  try {
    decoded = verifyRefreshToken(incomingToken);
  } catch {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  const { user, accessToken, refreshToken } = await authService.rotateRefreshToken(
    decoded.userId,
    incomingToken
  );
  setAuthCookies(res, accessToken, refreshToken);

  return res
    .status(200)
    .json(new ApiResponse(200, { user: user.toSafeObject(), accessToken }, "Token refreshed"));
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user._id);
  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
  return res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body.email);
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "If an account with that email exists, a reset link has been sent."
      )
    );
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password reset successfully. Please log in."));
});

export const getMe = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { user: req.user.toSafeObject() }, "Current user fetched"));
});
