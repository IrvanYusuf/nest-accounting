import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user-dto';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('users')
export class UsersController {
    constructor(private readonly userService: UsersService) { }

    @UseGuards(AuthGuard)
    @Get()
    async index() {
        const users = await this.userService.index()
        return {
            "message": "Successfully retrieved users",
            "data": users
        }
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async store(@Body() payload: CreateUserDto) {
        const user = await this.userService.store(payload)
        return {
            "message": "Success stored user",
            "data": user
        }
    }

    @UseGuards(AuthGuard)
    @Get(":userId")
    async show(@Param('userId') userId: string) {
        const user = await this.userService.show(userId)

        return {
            "message": "Successfully get single user",
            "data": user
        }
    }

    @UseGuards(AuthGuard)
    @Put(":userId")
    async update(@Param('userId') userId: string, @Body() payload: Partial<CreateUserDto>) {
        const updated = await this.userService.update(userId, payload)

        return {
            "message": "Successfully updated user",
            "data": updated
        }
    }

    @UseGuards(AuthGuard)
    @Delete(":userId")
    async destroy(@Param('userId') userId: string) {
        await this.userService.destroy(userId)

        return {
            "message": "Successfully deleted user",
        }
    }
}
