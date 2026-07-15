import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import {
  generateAccessToken,
  generateRefreshToken,
  generateHashedToken,
  hashToken,
} from "../utils/tokens.js";
import {
  sendEmail,
  buildVerificationEmail,
  buildResetPasswordEmail,
} from "../utils/sendEmail.js";

const VERIFY_EXPIRY_MS =
  (Number(process.env.EMAIL_VERIFICATION_TOKEN_EXPIRY_MIN) || 60) * 60 * 1000;
const RESET_EXPIRY_MS =
  (Number(process.env.PASSWORD_RESET_TOKEN_EXPIRY_MIN) || 30) * 60 * 1000;

export const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.conflict("An account with this email already exists");
  }

  const { rawToken, hashedToken } = generateHashedToken();

  const user = await User.create({
    name,
    email,
    password,
    emailVerificationTokenHash: hashedToken,
    emailVerificationExpires: new Date(Date.now() + VERIFY_EXPIRY_MS),
  });

  const verifyLink = `${process.env.CLIENT_URL}/verify-email?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "Verify your email",
    html: buildVerificationEmail(user.name, verifyLink),
  });

  return user;
};

export const verifyEmailToken = async (rawToken) => {
  const hashedToken = hashToken(rawToken);

  const user = await User.findOne({
    emailVerificationTokenHash: hashedToken,
    emailVerificationExpires: { $gt: new Date() },
  }).select("+emailVerificationTokenHash +emailVerificationExpires");

  if (!user) {
    throw ApiError.badRequest("Verification link is invalid or has expired");
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  return user;
};

export const authenticateUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  return issueTokensForUser(user);
};

export const issueTokensForUser = async (user) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokenHash = hashToken(refreshToken);
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  return { user, accessToken, refreshToken };
};

export const rotateRefreshToken = async (userId, presentedRefreshToken) => {
  const user = await User.findById(userId).select("+refreshTokenHash");
  if (!user || user.refreshTokenHash !== hashToken(presentedRefreshToken)) {
    throw ApiError.unauthorized("Invalid refresh token, please log in again");
  }
  return issueTokensForUser(user);
};

export const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
};

export const requestPasswordReset = async (email) => {
  const user = await User.findOne({ email });
  // Do not reveal whether the email exists — respond the same either way.
  if (!user) return;

  const { rawToken, hashedToken } = generateHashedToken();
  user.passwordResetTokenHash = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + RESET_EXPIRY_MS);
  await user.save({ validateBeforeSave: false });

  const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "Reset your password",
    html: buildResetPasswordEmail(user.name, resetLink),
  });
};

export const resetPassword = async (rawToken, newPassword) => {
  const hashedToken = hashToken(rawToken);

  const user = await User.findOne({
    passwordResetTokenHash: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select("+passwordResetTokenHash +passwordResetExpires");

  if (!user) {
    throw ApiError.badRequest("Reset link is invalid or has expired");
  }

  user.password = newPassword;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokenHash = undefined; // force re-login on all devices
  await user.save();

  return user;
};
