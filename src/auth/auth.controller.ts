import { Body, Controller, Get, HttpCode, HttpStatus, Post, Request, Res, UseGuards } from '@nestjs/common';
import { Response } from "express"
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { CreateUserDto } from 'src/users/dto/create-user-dto';
import { AuthRequest } from 'src/types/auth-request';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService, private configService: ConfigService) { }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async signIn(@Body() payload: any) {
        const result = await this.authService.signIn(payload.email, payload.password)
        const { token, userWithoutPassword: user } = result
        return {
            "message": "Success login",
            "data": { user, token }
        }
    }

    @Post('register')
    async register(@Body() payload: CreateUserDto) {
        const result = await this.authService.register(payload)
        const { token, user } = result
        return {
            "message": "Successfully registered",
            "data": { user, token }
        }
    }

    @UseGuards(AuthGuard)
    @Get("me")
    async me(@Request() req: AuthRequest) {
        const userId = req.user?.sub

        const user = await this.authService.me(userId!)

        return {
            "message": "Successfully get user",
            "data": user
        }
    }

    @Get('google')
    @UseGuards(GoogleAuthGuard)
    async googleAuth() { }

    @Get('google-callback')
    @UseGuards(GoogleAuthGuard)
    async googleAuthRedirect(@Request() req: any, @Res() res: Response) {
        const result = await this.authService.googleLogin(req.user)

        const { token } = result;
        return res.redirect(`${this.configService.get<string>("google.feUrl")}/login-success?token=${token}`)
    }
}
