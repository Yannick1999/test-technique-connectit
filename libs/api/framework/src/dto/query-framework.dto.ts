import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class QueryFrameworkDTO {
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@IsOptional()
	page?: number = 1;

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100)
	@IsOptional()
	pageSize?: number = 10;

	@IsString()
	@IsOptional()
	name?: string;

	@Type(() => Number)
	@IsInt()
	@IsOptional()
	codingLanguageId?: number;

	@Type(() => Number)
	@IsInt()
	@IsOptional()
	frameworkTypeId?: number;

	@IsIn(["id", "name", "releasedAt"])
	@IsOptional()
	sortBy?: "id" | "name" | "releasedAt" = "id";

	@IsIn(["asc", "desc"])
	@IsOptional()
	sortOrder?: "asc" | "desc" = "asc";
}
