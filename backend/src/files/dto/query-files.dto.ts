import { IsOptional, IsUUID } from 'class-validator';

export class QueryFilesDto {
  @IsOptional()
  @IsUUID()
  folderId?: string;
}
