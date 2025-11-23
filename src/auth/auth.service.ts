// src/auth/auth.service.ts
import {
    Injectable,
    UnauthorizedException,
    ConflictException,
  } from '@nestjs/common';
  import { UsersService } from '../users/users.service';
  import { JwtService } from '@nestjs/jwt';
  import * as bcrypt from 'bcrypt';
  import { SignupDto } from './dto/signup.dto';
  
  @Injectable()
  export class AuthService {
    constructor(
      private usersService: UsersService,
      private jwtService: JwtService,
    ) {}
  
    async signup(signupDto: SignupDto) {
      const hashedPassword = await bcrypt.hash(signupDto.password, 12); // 12 is better than 10
  
      try {
        const user = await this.usersService.create({
          ...signupDto,
          password: hashedPassword,
        });
  
        const payload = { sub: user._id, email: user.email };
  
        return {
          access_token: this.jwtService.sign(payload),
          user: {
            id: user._id,
            email: user.email,
            name: user.name,
            roles: user.roles ?? ['user'], // safe fallback
          },
        };
      } catch (error) {
        // This catches MongoDB duplicate key error from UsersService
        if (error instanceof ConflictException) {
          throw error;
        }
        throw new ConflictException('Email already exists');
      }
    }
  
    async login(email: string, password: string) {
      const user = await this.usersService.findByEmail(email);
  
      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }
  
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }
  
      const payload = { sub: user._id, email: user.email };
  
      return {
        access_token: this.jwtService.sign(payload),
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          roles: user.roles ?? ['user'],
        },
      };
    }
  }