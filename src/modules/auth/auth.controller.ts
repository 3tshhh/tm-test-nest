import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Get,
  Delete,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiTags, ApiOperation, ApiCookieAuth } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { AuthCredentialsDto } from "./dto/auth-credentials.dto";

@ApiTags("Authentication")
@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("signup")
  @ApiOperation({ summary: "Register a new user" })
  signUp(@Body() authCredentialsDto: AuthCredentialsDto): Promise<void> {
    return this.authService.signUp(authCredentialsDto);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard("local"))
  @ApiOperation({ summary: "Login with email and password" })
  login(@Request() req: any): any {
    return {
      message: "Login successful",
      user: {
        id: req.user.id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        role: req.user.role,
      },
    };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Logout current user" })
  logout(@Request() req: any): { message: string } {
    req.logout((err: any) => {
      if (err) {
        return { message: "Logout failed" };
      }
    });
    return { message: "Logout successful" };
  }

  @Get("me")
  @UseGuards(AuthGuard("session"))
  @ApiCookieAuth()
  @ApiOperation({ summary: "Get current logged in user" })
  getProfile(@Request() req: any) {
    return req.user;
  }

  @Delete("me")
  @UseGuards(AuthGuard("session"))
  @ApiCookieAuth()
  @ApiOperation({ summary: "Delete current user account" })
  async deleteAccount(@Request() req: any): Promise<{ message: string }> {
    return { message: "Account deletion not implemented yet" };
  }
}
