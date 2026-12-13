import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

function normalizeEmail(value: unknown) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function sameEmail(email: string) {
  const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return { email: { $regex: `^${escaped}$`, $options: 'i' } };
}

export const register = async (req: Request, res: Response) => {
  const email = normalizeEmail(req.body.email);
  const { password, name } = req.body;

  if (!email || !password || !name || (typeof name === 'string' && !name.trim())) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Los campos email, password y name son obligatorios' },
    });
    return;
  }

  if (typeof password !== 'string') {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Los campos email y password deben ser textos' },
    });
    return;
  }

  if(password.length < 8){
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'La contraseña debe tener al menos 8 caracteres' },
    });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const taken = await User.findOne(sameEmail(email));
  if (taken) {
    res.status(409).json({
      success: false,
      data: null,
      error: { message: 'Ese email ya está en uso' },
    });
    return;
  }

  try {
    const user = await User.create({
      email,
      password: hashedPassword,
      name: typeof name === 'string' ? name.trim() : name,
    });
    res.status(201).json({
      success: true,
      data: { userId: user._id, email: user.email, name: user.name },
      error: null,
    });
  } catch (err: unknown) {
    if (err instanceof mongoose.mongo.MongoServerError && err.code === 11000) {
      res.status(409).json({
        success: false,
        data: null,
        error: { message: 'Ese email ya está en uso' },
      });
      return;
    }
    throw err;
  }
};

export const login = async (req: Request, res: Response) => {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;

  if (!email || !password) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Los campos email y password son obligatorios' },
    });
    return;
  }

  const user = await User.findOne(sameEmail(email));
  if (!user) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Credenciales inválidas' },
    });
    return;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Credenciales inválidas' },
    });
    return;
  }

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  });

  res.status(200).json({
    success: true,
    data: {
      token,
      user: { userId: user._id, email: user.email, name: user.name },
    },
    error: null,
  });
};

export const getProfile = async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'No se encontró el usuario' },
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: {
      user: { userId: user._id, email: user.email, name: user.name },
    },
    error: null,
  });
};
