import { Test, TestingModule } from '@nestjs/testing';
import { FilesService } from './files.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { File } from './file.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

// Mock uuid
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-1234'),
}));

// Mock fs
jest.mock('fs/promises');

describe('FilesService', () => {
  let service: FilesService;
  let fileRepository: any;

  const mockFile = {
    id: '123',
    name: 'test.txt',
    type: 'file',
    size: 1024,
    mimeType: 'text/plain',
    path: 'test-path.txt',
    parentId: null,
    ownerId: 'user123',
    isPublic: false,
    order: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockFolder = {
    id: '456',
    name: 'Test Folder',
    type: 'folder',
    parentId: null,
    ownerId: 'user123',
    isPublic: false,
    order: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockFileRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    findBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilesService,
        {
          provide: getRepositoryToken(File),
          useValue: mockFileRepository,
        },
      ],
    }).compile();

    service = module.get<FilesService>(FilesService);
    fileRepository = module.get(getRepositoryToken(File));

    jest.clearAllMocks();
  });

  describe('getFiles', () => {
    it('should return files for a user', async () => {
      mockFileRepository.find.mockResolvedValue([mockFile, mockFolder]);

      const result = await service.getFiles('user123');

      expect(result).toEqual([mockFile, mockFolder]);
      expect(mockFileRepository.find).toHaveBeenCalled();
    });

    it('should return files in a specific folder', async () => {
      mockFileRepository.find.mockResolvedValue([mockFile]);

      const result = await service.getFiles('user123', 'folder123');

      expect(result).toEqual([mockFile]);
    });
  });

  describe('createFolder', () => {
    it('should create a folder successfully', async () => {
      const createFolderDto = { name: 'New Folder', parentId: undefined };

      mockFileRepository.findOne.mockResolvedValue(null);
      mockFileRepository.create.mockReturnValue(mockFolder);
      mockFileRepository.save.mockResolvedValue(mockFolder);

      const result = await service.createFolder('user123', createFolderDto);

      expect(result).toEqual(mockFolder);
      expect(mockFileRepository.create).toHaveBeenCalled();
    });

    it('should throw BadRequestException if folder with same name exists', async () => {
      const createFolderDto = { name: 'Existing Folder', parentId: undefined };

      mockFileRepository.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockFolder);

      await expect(
        service.createFolder('user123', createFolderDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getFileById', () => {
    it('should return file if user is owner', async () => {
      mockFileRepository.findOne.mockResolvedValue(mockFile);

      const result = await service.getFileById('user123', '123');

      expect(result).toEqual(mockFile);
    });

    it('should return public file even if not owner', async () => {
      const publicFile = { ...mockFile, ownerId: 'otheruser', isPublic: true };
      mockFileRepository.findOne.mockResolvedValue(publicFile);

      const result = await service.getFileById('user123', '123');

      expect(result).toEqual(publicFile);
    });

    it('should throw NotFoundException if file not found', async () => {
      mockFileRepository.findOne.mockResolvedValue(null);

      await expect(service.getFileById('user123', '123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateFile', () => {
    it('should update file successfully', async () => {
      const updateDto = { name: 'updated.txt' };
      const updatedFile = { ...mockFile, name: 'updated.txt' };

      mockFileRepository.findOne
        .mockResolvedValueOnce(mockFile)
        .mockResolvedValueOnce(null);
      mockFileRepository.save.mockResolvedValue(updatedFile);

      const result = await service.updateFile('user123', '123', updateDto);

      expect(result.name).toBe('updated.txt');
    });

    it('should throw NotFoundException if file not found', async () => {
      mockFileRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateFile('user123', '123', { name: 'new.txt' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteFile', () => {
    it('should delete a file successfully', async () => {
      mockFileRepository.findOne.mockResolvedValue(mockFile);
      mockFileRepository.remove.mockResolvedValue(mockFile);

      await service.deleteFile('user123', '123');

      expect(mockFileRepository.remove).toHaveBeenCalledWith(mockFile);
    });

    it('should throw NotFoundException if file not found', async () => {
      mockFileRepository.findOne.mockResolvedValue(null);

      await expect(service.deleteFile('user123', '123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('searchFiles', () => {
    it('should search files by name', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockFile]),
      };

      mockFileRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.searchFiles('user123', 'test');

      expect(result).toEqual([mockFile]);
    });
  });
});
