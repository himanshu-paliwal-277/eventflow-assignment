import { env } from "../config/env.js";

const sevenDays = 7 * 24 * 60 * 60 * 1000;

const isLocalOrigin = (origin = "") => {
  if (!origin) {
    return true;
  }

  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

const cookieOptions = (origin) => {
  const local = isLocalOrigin(origin);

  return {
    httpOnly: true,
    path: "/",
    sameSite: local ? "lax" : "none",
    secure: local ? env.NODE_ENV === "production" : true,
    partitioned: !local,
  };
};

export const setAuthCookie = (res, token, origin) => {
  res.cookie("token", token, {
    ...cookieOptions(origin),
    maxAge: sevenDays,
  });
};

export const clearAuthCookie = (res, origin) => {
  res.clearCookie("token", cookieOptions(origin));
};

export const setAdminCookie = (res, token, origin) => {
  res.cookie("adminToken", token, {
    ...cookieOptions(origin),
    maxAge: sevenDays,
  });
};

export const clearAdminCookie = (res, origin) => {
  res.clearCookie("adminToken", cookieOptions(origin));
};
