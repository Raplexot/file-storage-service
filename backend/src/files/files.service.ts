import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, In } from 'typeorm';
import { File } from './file.entity';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  private readonly uploadDir = path.join(process.cwd(), 'uploads');

  constructor(
    @InjectRepository(File)
    private fileRepository: Repository<File>,
  ) {
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
    }
  }

  async getFiles(userId: string, folderId?: string): Promise<File[]> {
    return this.fileRepository.find({
      where: {
        ownerId: userId,
        parentId: folderId ? folderId : IsNull(),
      },
      order: {
        order: 'ASC',
        type: 'DESC',
        name: 'ASC',
      },
    });
  }

  async createFolder(
    userId: string,
    createFolderDto: CreateFolderDto,
  ): Promise<File> {
    const { name, parentId } = createFolderDto;

    if (parentId) {
      const parent = await this.fileRepository.findOne({
        where: { id: parentId, ownerId: userId },
      });

      if (!parent) {
        throw new NotFoundException('Parent folder not found');
      }

      if (parent.type !== 'folder') {
        throw new BadRequestException('Parent must be a folder');
      }
    }

    const existing = await this.fileRepository.findOne({
      where: {
        name,
        parentId: parentId ? parentId : IsNull(),
        ownerId: userId,
        type: 'folder',
      },
    });

    if (existing) {
      throw new BadRequestException('Folder with this name already exists');
    }

    const folder = this.fileRepository.create({
      name,
      type: 'folder',
      parentId: parentId || null,
      ownerId: userId,
    });

    return this.fileRepository.save(folder);
  }

  async uploadFile(
    userId: string,
    file: Express.Multer.File,
    parentId?: string,
  ): Promise<File> {
    if (parentId) {
      const parent = await this.fileRepository.findOne({
        where: { id: parentId, ownerId: userId },
      });

      if (!parent) {
        throw new NotFoundException('Parent folder not found');
      }

      if (parent.type !== 'folder') {
        throw new BadRequestException('Parent must be a folder');
      }
    }

    const fileExt = path.extname(file.originalname);
    const fileName = `${uuidv4()}${fileExt}`;
    const filePath = path.join(this.uploadDir, fileName);

    await fs.writeFile(filePath, file.buffer);

    const fileEntity = this.fileRepository.create({
      name: file.originalname,
      type: 'file',
      size: file.size,
      mimeType: file.mimetype,
      path: fileName,
      parentId: parentId || null,
      ownerId: userId,
    });

    return this.fileRepository.save(fileEntity);
  }

  async getFileById(userId: string, fileId: string): Promise<File> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    if (file.ownerId !== userId && !file.isPublic) {
      throw new ForbiddenException('Access denied');
    }

    return file;
  }

  async updateFile(
    userId: string,
    fileId: string,
    updateFileDto: UpdateFileDto,
  ): Promise<File> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId, ownerId: userId },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    if (updateFileDto.name && updateFileDto.name !== file.name) {
      const existing = await this.fileRepository.findOne({
        where: {
          name: updateFileDto.name,
          parentId: file.parentId ? file.parentId : IsNull(),
          ownerId: userId,
          type: file.type,
        },
      });

      if (existing) {
        throw new BadRequestException(
          'File or folder with this name already exists',
        );
      }
    }

    Object.assign(file, updateFileDto);
    return this.fileRepository.save(file);
  }

  async cloneItem(userId: string, fileId: string): Promise<File> {
    const originalFile = await this.fileRepository.findOne({
      where: { id: fileId, ownerId: userId },
    });

    if (!originalFile) {
      throw new NotFoundException('File or folder not found');
    }

    // Generate new name with "Copy" suffix
    const baseName = originalFile.name;
    let copyName = `${baseName} (Copy)`;
    let counter = 1;

    // Check for duplicates and increment counter
    while (
      await this.fileRepository.findOne({
        where: {
          name: copyName,
          parentId: originalFile.parentId ? originalFile.parentId : IsNull(),
          ownerId: userId,
          type: originalFile.type,
        },
      })
    ) {
      counter++;
      copyName = `${baseName} (Copy ${counter})`;
    }

    if (originalFile.type === 'folder') {
      // Clone folder (without children for simplicity)
      const newFolder = this.fileRepository.create({
        name: copyName,
        type: 'folder',
        parentId: originalFile.parentId,
        ownerId: userId,
        isPublic: originalFile.isPublic,
      });

      return this.fileRepository.save(newFolder);
    } else {
      // Clone file - copy the physical file
      if (!originalFile.path) {
        throw new BadRequestException('Original file has no path');
      }

      const originalPath = path.join(this.uploadDir, originalFile.path);

      // Check if original file exists
      try {
        await fs.access(originalPath);
      } catch (error) {
        console.log(error);
        throw new NotFoundException(
          'Original file not found on disk. The file may have been deleted or moved.',
        );
      }

      const fileExt = path.extname(originalFile.path);
      const newFileName = `${uuidv4()}${fileExt}`;
      const newFilePath = path.join(this.uploadDir, newFileName);

      // Copy the physical file
      try {
        await fs.copyFile(originalPath, newFilePath);
      } catch (error) {
        console.error('Error copying file:', error);
        throw new BadRequestException('Failed to copy file');
      }

      const newFile = this.fileRepository.create({
        name: copyName,
        type: 'file',
        size: originalFile.size,
        mimeType: originalFile.mimeType,
        path: newFileName,
        parentId: originalFile.parentId,
        ownerId: userId,
        isPublic: originalFile.isPublic,
      });

      return this.fileRepository.save(newFile);
    }
  }

  async deleteFile(userId: string, fileId: string): Promise<void> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId, ownerId: userId },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    if (file.type === 'folder') {
      await this.deleteFolder(userId, fileId);
    } else if (file.path) {
      const filePath = path.join(this.uploadDir, file.path);
      try {
        await fs.unlink(filePath);
      } catch (error) {
        console.error('Error deleting file:', error);
      }
    }

    await this.fileRepository.remove(file);
  }

  private async deleteFolder(userId: string, folderId: string): Promise<void> {
    const children = await this.fileRepository.find({
      where: { parentId: folderId, ownerId: userId },
    });

    for (const child of children) {
      if (child.type === 'folder') {
        await this.deleteFolder(userId, child.id);
      } else if (child.path) {
        const filePath = path.join(this.uploadDir, child.path);
        try {
          await fs.unlink(filePath);
        } catch (error) {
          console.error('Error deleting file:', error);
        }
      }
      await this.fileRepository.remove(child);
    }
  }

  async downloadFile(userId: string, fileId: string): Promise<string> {
    const file = await this.getFileById(userId, fileId);

    if (file.type === 'folder') {
      throw new BadRequestException('Cannot download a folder');
    }

    if (!file.path) {
      throw new NotFoundException('File not found on disk');
    }

    const filePath = path.join(this.uploadDir, file.path);

    try {
      await fs.access(filePath);
      return filePath;
    } catch {
      throw new NotFoundException('File not found on disk');
    }
  }

  async searchFiles(userId: string, query: string): Promise<File[]> {
    return this.fileRepository
      .createQueryBuilder('file')
      .where('file.ownerId = :userId', { userId })
      .andWhere('LOWER(file.name) LIKE LOWER(:query)', {
        query: `%${query}%`,
      })
      .orderBy('file.type', 'DESC')
      .addOrderBy('file.name', 'ASC')
      .getMany();
  }

  // Add this method to the FilesService class

  async reorderItems(userId: string, itemIds: string[]): Promise<void> {
    const items = await this.fileRepository.findBy({
      id: In(itemIds),
      ownerId: userId,
    });

    if (items.length !== itemIds.length) {
      throw new BadRequestException('Some items not found');
    }

    await Promise.all(
      itemIds.map((id, index) =>
        this.fileRepository.update({ id }, { order: index }),
      ),
    );
  }
}
