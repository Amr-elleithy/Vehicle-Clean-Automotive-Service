import api from "./api";

const TOKEN_KEY = "authToken";
const PHONE_KEY = "phone";

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const getAuthToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const isAuthenticated = () => {
  return Boolean(getAuthToken());
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(PHONE_KEY);
};

export const login = async (username, password) => {
  const response = await api.post("/v1/auth/signin", {
    username,
    password,
  });

  // Save phone if OTP verification is required next
  if (username) {
    localStorage.setItem(PHONE_KEY, username);
  }

  // Save token immediately if signin already returns one
  const token = response.data?.token || response.data?.accessToken;
  if (token) {
    setAuthToken(token);
  }

  return response.data;
};

export const verifyOtp = async (code) => {
  const phone = localStorage.getItem(PHONE_KEY);
  const response = await api.post("/v1/auth/verify-otp", {
    type: "phone",
    username: phone,
    code,
  });

  // Save token after OTP succeeds so ProtectedRoute sees the user as logged in
  const token = response.data?.token || response.data?.accessToken;
  if (token) {
    setAuthToken(token);
  }

  return response.data;
};

export const logout = async () => {
    await api.post("/v1/auth/signout");
    clearAuthSession();
};