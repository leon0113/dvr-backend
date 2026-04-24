import bcrypt from 'bcrypt';
import { jwtHelpers } from '../../../../helpers/jwtHelpers';
import ApiError from '../../../../errors/ApiError';
import { UserModel } from './user.model';
import config from '../../../../config';

const loginUser = async (email: string, password: string) => {
  const user = await UserModel.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  const token = jwtHelpers.createToken(
    { id: user._id, email: user.email, role: user.role },
    config.jwt_secret,
    config.jwt_expires_in
  );

  return { token, role: user.role, name: user.name, email: user.email };
};

const signupUser = async (email: string, password: string) => {
  const normalized = email.trim().toLowerCase();
  const existing = await UserModel.findOne({ email: normalized });
  if (existing) throw new ApiError(409, 'An account with that email already exists');

  const user = await UserModel.create({
    name: normalized.split('@')[0],
    email: normalized,
    password,
    role: 'user',
  });

  const token = jwtHelpers.createToken(
    { id: user._id, email: user.email, role: user.role },
    config.jwt_secret,
    config.jwt_expires_in
  );

  return { token, role: user.role, name: user.name, email: user.email };
};

const listUsers = async () => {
  // Admin dashboard table — non-admins excluded, newest signups first.
  return UserModel.find({ role: 'user' })
    .select('email createdAt')
    .sort({ createdAt: -1 })
    .lean();
};

export const authService = { loginUser, signupUser, listUsers };
