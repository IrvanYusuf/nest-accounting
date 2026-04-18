import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from "bcrypt"
import { generateNumber } from 'src/utils';
import { CreateUserDto } from './dto/create-user-dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService, private configService: ConfigService) { }

    async index() {
        return await this.prisma.user.findMany({ omit: { password: true } })
    }
    async show(userId: string) {
        const user = await this.prisma.user.findFirst({ where: { id: userId }, omit: { password: true } })

        return user
    }

    async store(payload: CreateUserDto) {
        let hashedPassword;
        if (payload.password) {
            hashedPassword = await bcrypt.hash(payload.password, this.configService.get<string>('hash.salt') as string)
        }

        const username = await this.generateUsername(payload.name)

        const existingUser = await this.prisma.user.findUnique({ where: { email: payload.email } })

        if (existingUser) {
            throw new BadRequestException('Email already exists')
        }

        const user = await this.prisma.user.create({
            data: {
                name: payload.name,
                email: payload.email,
                avatar: payload?.avatar,
                bio: payload?.bio,
                birthDate: payload?.birthDate,
                role: payload.role,
                password: hashedPassword ?? null,
                username: username,
            },
            omit: {
                password: true
            }
        })

        return user
    }

    async update(userId: string, payload: Partial<CreateUserDto>) {
        const existingUser = await this.prisma.user.findUnique({
            where: { id: userId }
        })

        if (!existingUser) {
            throw new NotFoundException('User not found')
        }

        if (payload.email && payload.email !== existingUser.email) {
            const emailExist = await this.prisma.user.findUnique({
                where: { email: payload.email }
            })

            if (emailExist) {
                throw new BadRequestException('Email already exists')
            }
        }

        let hashedPassword: string | undefined;

        if (payload.password) {
            hashedPassword = await bcrypt.hash(
                payload.password,
                this.configService.get<string>('hash.salt') as string
            )
        }

        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                name: payload.name,
                email: payload.email,
                avatar: payload.avatar,
                bio: payload.bio,
                birthDate: payload.birthDate,
                role: payload.role,
                ...(hashedPassword && { password: hashedPassword }),
            },
            omit: {
                password: true
            }
        })

        return updatedUser
    }
    async destroy(userId: string) {
        const user = await this.prisma.user.findFirst({ where: { id: userId } })
        if (!user) {
            throw new NotFoundException("User not found")
        }

        await this.prisma.user.delete({ where: { id: userId } })

        return true
    }

    async generateUsername(name: string): Promise<string> {
        let baseUsername = name.toLowerCase().replace(/\s+/g, '');

        let username = `${baseUsername}${generateNumber()}`;

        while (true) {
            const existing = await this.prisma.user.findFirst({
                where: { username },
            });

            if (!existing) break;

            username = `${baseUsername}${generateNumber()}`;
        }

        return username;
    }
}
