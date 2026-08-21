import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    private readonly jwtService: JwtService,
  ) {}

  // REGISTER
  async register(registerDto: RegisterDto) {
    try {
      const name = registerDto.name.trim();
      const email = registerDto.email.trim().toLowerCase();
      const password = registerDto.password;

      const existingUser = await this.userModel.findOne({
        email,
      });

      if (existingUser) {
        throw new ConflictException(
          'Email already registered',
        );
      }

      const hashedPassword = await bcrypt.hash(
        password,
        10,
      );

      const user = await this.userModel.create({
        name,
        email,
        password: hashedPassword,
      });

      return {
        message: 'User registered successfully',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      };
    } catch (error) {
      console.error('REGISTER ERROR:', error);

      if (error instanceof ConflictException) {
        throw error;
      }

      throw new InternalServerErrorException(
        error?.message || 'Registration failed',
      );
    }
  }

  // LOGIN
  async login(loginDto: LoginDto) {
    const email = loginDto.email.trim().toLowerCase();
    const password = loginDto.password;

    const user = await this.userModel.findOne({
      email,
    });

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password,
    );

    if (!passwordMatch) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const payload = {
      userId: user._id.toString(),
      email: user.email,
    };

    const token = this.jwtService.sign(payload);

    return {
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    };
  }
}