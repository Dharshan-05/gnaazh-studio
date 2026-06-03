import { 
  Body, 
  Controller, 
  Delete, 
  Get, 
  Param, 
  Post, 
  Put, 
  UseGuards,
  Req
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/guards/auth.guard';
import { CreatePackageDto, UpdatePackageDto } from './packages.dto';
import { PackagesService } from './packages.service';
import { AuditService } from '../audit/audit.service';

@ApiTags('Packages')
@Controller()
export class PackagesController {
  constructor(
    private readonly packagesService: PackagesService,
    private readonly auditService: AuditService,
  ) {}

  @Get('packages')
  @ApiOperation({ summary: 'Retrieve all photography and videography packages' })
  @ApiResponse({ status: 200, description: 'List of all available packages' })
  async getAllPackages() {
    return this.packagesService.findAll();
  }

  @Post('admin/packages')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new photography package (Admin only)' })
  @ApiResponse({ status: 201, description: 'Package successfully created' })
  @ApiResponse({ status: 401, description: 'Unauthorized credentials session' })
  async createPackage(@Body() dto: CreatePackageDto, @Req() req: any) {
    const result = await this.packagesService.create(dto);
    await this.auditService.log(req.user?.email || req.user?.id, 'CREATE', 'package', result.id, { name: dto.name, price: dto.price });
    return result;
  }

  @Put('admin/packages/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an existing photography package details (Admin only)' })
  @ApiResponse({ status: 200, description: 'Package successfully updated' })
  @ApiResponse({ status: 404, description: 'Package with specified ID not found' })
  async updatePackage(@Param('id') id: string, @Body() dto: UpdatePackageDto, @Req() req: any) {
    const result = await this.packagesService.update(id, dto);
    await this.auditService.log(req.user?.email || req.user?.id, 'UPDATE', 'package', id, dto);
    return result;
  }

  @Delete('admin/packages/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a photography package (Admin only)' })
  @ApiResponse({ status: 200, description: 'Package successfully deleted' })
  @ApiResponse({ status: 404, description: 'Package with specified ID not found' })
  async deletePackage(@Param('id') id: string, @Req() req: any) {
    const result = await this.packagesService.remove(id);
    await this.auditService.log(req.user?.email || req.user?.id, 'DELETE', 'package', id, { result });
    return result;
  }
}
