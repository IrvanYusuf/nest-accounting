import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from "bcrypt"
import { CreateUserDto } from 'src/users/dto/create-user-dto';
import { UsersService } from 'src/users/users.service';
import { ConfigService } from '@nestjs/config';
import { CreateUserWithGoogleDto } from 'src/users/dto/create-user-with-google-dto';

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private jwtService: JwtService, private userService: UsersService, private configService: ConfigService) { }

    async signIn(email: string, password: string) {
        const user = await this.prisma.user.findUnique({ where: { email } })
        const checkValidPassword = await bcrypt.compare(password, user?.password!)
        if (!user || !checkValidPassword) {
            throw new UnauthorizedException()
        }
        const payload = { sub: user.id, username: user.username };
        const token = this.jwtService.sign(
            payload,
            { secret: this.configService.get<string>('jwt.secret'), expiresIn: this.configService.get<string>('jwt.expiresIn') as any })
        const { password: _, ...userWithoutPassword } = user
        return { token, userWithoutPassword }
    }

    async register(payload: CreateUserDto) {
        const user = await this.userService.store(payload)
        const payloadToken = { sub: user.id, username: user.username };
        const token = this.jwtService.sign(
            payloadToken,
            { secret: this.configService.get<string>('jwt.secret'), expiresIn: this.configService.get<string>('jwt.expiresIn') as any })
        return { token, user }
    }

    async me(userId: string) {
        const user = await this.prisma.user.findFirst(
            {
                where: { id: userId },
                omit: { password: true }
            })
        if (!user) {
            throw new NotFoundException("User not found")
        }

        return user
    }

    async googleLogin(user: CreateUserWithGoogleDto) {
        let existingUser = await this.prisma.user.findUnique({
            where: { email: user.email },
        });

        let storeUser;

        if (!existingUser) {
            const payload: CreateUserDto = {
                name: user.name,
                email: user.email,
                password: '',
                role: user.role,
            };

            storeUser = await this.userService.store(payload);
        } else {
            storeUser = existingUser
        }

        const token = this.jwtService.sign(
            {
                sub: storeUser.id,
                username: storeUser.username,
            },
            {
                secret: this.configService.get('jwt.secret'),
                expiresIn: this.configService.get('jwt.expiresIn'),
            }
        );

        return {
            user: storeUser,
            token,
        };
    }
}
