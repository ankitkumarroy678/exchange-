import type { Request, Response } from "express";
import { signinZod, signupZod } from "../types/auth.zod";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";
import { sendWelcomeEmail } from "../lib/email";

export const signupController = async (req: Request, res: Response) => {
  const validation = signupZod.safeParse(req.body);
  if (!validation.success) {
    return res.status(401).json({
      message: "Invalid Input!",
    });
  }

  const { username, email, password } = validation.data;

  const userExists = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (userExists) {
    return res.status(401).json({
      message: "User already exists!",
    });
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: hashPassword,
    },
  });

  const welcomeEmail = await sendWelcomeEmail(user.email, user.username);

  const accessToken = jwt.sign(
    { userId: user.id },
    process.env.ACCESS_SECRET || "",
    {
      expiresIn: "20sec",
    },
  );

  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.REFRESH_SECRET || "",
    {
      expiresIn: "15d",
    },
  );

  const tokenHash = createHash("sha256").update(refreshToken).digest("hex");

  await prisma.refreshToken.create({
    data: {
      tokenHash,
      userId: user.id,
    },
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
  });
  res.status(200).json({
    message: "Signup Successful!",
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
    },
    welcomeEmail,
    token: accessToken,
  });
};
export const signinController = async (req: Request, res: Response) => {
  try {
    const validation = signinZod.safeParse(req.body);
    if (!validation.success) {
      return res.status(401).json({
        message: "Invalid Input!",
      });
    }

    const { email, password } = validation.data;

    const userExists = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!userExists) {
      return res.status(409).json({
        message: "Incorrect email or password",
      });
    }

    const checkPassword = await bcrypt.compare(password, userExists.password);
    if (!checkPassword) {
      return res.status(409).json({
        message: "Incorrect email or password",
      });
    }

    const accessToken = jwt.sign(
      { userId: userExists.id },
      process.env.ACCESS_SECRET || "",
      { expiresIn: "20sec" },
    );
    const refreshToken = jwt.sign(
      { userId: userExists.id },
      process.env.REFRESH_SECRET || "",
      { expiresIn: "15d" },
    );

    const tokenHash = createHash("sha256").update(refreshToken).digest("hex");

    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: userExists.id,
      },
    });

    res.cookie("refreshToken", refreshToken, { httpOnly: true });
    return res.status(200).json({
      message: "Successfully Login",
      token: accessToken,
      user: {
        id: userExists.id,
        username: userExists.username,
        email: userExists.email,
      },
    });
  } catch (err) {
    return res.status(500).json({
      error: "Server Error!",
    });
  }
};

export const refreshController = async (req: Request, res: Response) => {
  try {
    const refreshtoken = req.cookies.refreshToken;

    if (!refreshtoken) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const payload = jwt.verify(
      refreshtoken,
      process.env.REFRESH_SECRET || "",
    ) as jwt.JwtPayload;

    const recivedHash = createHash("sha256").update(refreshtoken).digest("hex");

    const session = await prisma.refreshToken.findUnique({
      where: {
        tokenHash: recivedHash,
      },
    });

    if (!session || session.userId !== payload.userId) {
      return res.status(401).json({
        message: "Invalid or expired refresh session",
      });
    }

    const accessToken = jwt.sign(
      { userId: payload.userId },
      process.env.ACCESS_SECRET || "",
      { expiresIn: "20sec" },
    );
    console.log("Created new");
    return res.status(200).json({
      message: "New Access token is generated",
      token: accessToken,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Server Error!",
    });
  }
};

export const meController = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    res.status(200).json({
      user,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Server Error!",
    });
  }
};

export const logoutController = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      const tokenHash = createHash("sha256").update(refreshToken).digest("hex");

      await prisma.refreshToken.deleteMany({
        where: {
          tokenHash,
        },
      });
    }
    res.clearCookie("refreshToken");
    res.status(200).json({
      message: "logout Successfuly",
    });
  } catch (err) {
    return res.status(500).json({
      message: "Serevr Error",
    });
  }
};
