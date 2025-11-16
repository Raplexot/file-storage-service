import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { Response } from 'express';
import { FilesService } from './files.service';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { GetUser } from '../auth/get-user.decorator';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import { QueryFilesDto } from './dto/query-files.dto';
import { ReorderItemsDto } from './dto/reorder-items.dto';

@ApiTags('files')
@Controller('files')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get()
  @ApiOperation({ summary: 'Get files and folders in current directory' })
  @ApiResponse({ status: 200, description: 'Files retrieved successfully' })
  async getFiles(@GetUser('id') userId: string, @Query() query: QueryFilesDto) {
    return this.filesService.getFiles(userId, query.folderId);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search files and folders by name' })
  @ApiResponse({ status: 200, description: 'Search results returned' })
  async searchFiles(
    @GetUser('id') userId: string,
    @Query('query') query: string,
  ) {
    return this.filesService.searchFiles(userId, query);
  }

  @Post('folder')
  @ApiOperation({ summary: 'Create a new folder' })
  @ApiResponse({ status: 201, description: 'Folder created successfully' })
  @ApiResponse({
    status: 400,
    description: 'Folder with this name already exists',
  })
  async createFolder(
    @GetUser('id') userId: string,
    @Body() createFolderDto: CreateFolderDto,
  ) {
    return this.filesService.createFolder(userId, createFolderDto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        parentId: {
          type: 'string',
          format: 'uuid',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  async uploadFile(
    @GetUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('parentId') parentId?: string,
  ) {
    return this.filesService.uploadFile(userId, file, parentId);
  }

  @Post(':id/clone')
  @ApiOperation({ summary: 'Clone a file or folder' })
  @ApiResponse({ status: 201, description: 'Item cloned successfully' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async cloneItem(
    @GetUser('id') userId: string,
    @Param('id', ParseUUIDPipe) fileId: string,
  ) {
    return this.filesService.cloneItem(userId, fileId);
  }

  @Post('reorder')
  @ApiOperation({ summary: 'Reorder files and folders' })
  @ApiResponse({ status: 200, description: 'Items reordered successfully' })
  async reorderItems(
    @GetUser('id') userId: string,
    @Body() reorderDto: ReorderItemsDto,
  ) {
    await this.filesService.reorderItems(userId, reorderDto.itemIds);
    return { message: 'Items reordered successfully' };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get file or folder details' })
  @ApiResponse({ status: 200, description: 'File details returned' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getFile(
    @GetUser('id') userId: string,
    @Param('id', ParseUUIDPipe) fileId: string,
  ) {
    return this.filesService.getFileById(userId, fileId);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download a file' })
  @ApiResponse({ status: 200, description: 'File downloaded' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async downloadFile(
    @GetUser('id') userId: string,
    @Param('id', ParseUUIDPipe) fileId: string,
    @Res() res: Response,
  ) {
    const file = await this.filesService.getFileById(userId, fileId);
    const filePath = await this.filesService.downloadFile(userId, fileId);

    const isInline =
      file.mimeType?.startsWith('image/') ||
      file.mimeType?.startsWith('video/') ||
      file.mimeType?.startsWith('audio/') ||
      file.mimeType === 'application/pdf';

    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      isInline
        ? `inline; filename="${file.name}"`
        : `attachment; filename="${file.name}"`,
    );

    res.sendFile(filePath);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update file or folder (rename, change visibility)',
  })
  @ApiResponse({ status: 200, description: 'Item updated successfully' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async updateFile(
    @GetUser('id') userId: string,
    @Param('id', ParseUUIDPipe) fileId: string,
    @Body() updateFileDto: UpdateFileDto,
  ) {
    return this.filesService.updateFile(userId, fileId, updateFileDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete file or folder' })
  @ApiResponse({ status: 200, description: 'Item deleted successfully' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async deleteFile(
    @GetUser('id') userId: string,
    @Param('id', ParseUUIDPipe) fileId: string,
  ) {
    await this.filesService.deleteFile(userId, fileId);
    return { message: 'File deleted successfully' };
  }
}
