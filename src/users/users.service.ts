// src/users/users.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { SignupDto } from '../auth/dto/signup.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  // Called from AuthService during signup
  async create(signupDto: SignupDto): Promise<User> {
    const existing = await this.userModel.findOne({ email: signupDto.email });
    if (existing) {
      throw new ConflictException('Email already in use');
    }
    const user = new this.userModel({
      email: signupDto.email,
      password: signupDto.password, // hashed in AuthService already
      name: signupDto.name,
      roles: ['user'],
    });
    return user.save();
  }

  // Used by AuthService & JwtStrategy
  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).select('+password').exec();
  }

  // Used by JwtStrategy
  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).exec();
  }

  // Used by UsersController
  async update(id: string, updateDto: UpdateUserDto): Promise<User> {
    const updated = await this.userModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  // Optional: find all (admin only)
  async findAll(): Promise<User[]> {
    return this.userModel.find().select('-password').exec();
  }
}