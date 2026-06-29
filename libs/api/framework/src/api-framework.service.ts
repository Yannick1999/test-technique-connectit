import { Injectable } from "@nestjs/common";
import { LoggerService, PrismaService } from "@nx-nestjs-angular-starter/connectit-shared-api";
import { Prisma, type Framework } from "@prisma/client";
import { type CreateFrameworkDTO } from "./dto/create-framework.dto";
import { type QueryFrameworkDTO } from "./dto/query-framework.dto";
import { type UpdateFrameworkDTO } from "./dto/update-framework.dto";

const where = {
	deletedAt: null,
} satisfies Prisma.FrameworkWhereInput;

const include = {
	codingLanguage: true,
	frameworkType: true,
} satisfies Prisma.FrameworkInclude;

export type ReadOneFramework = Prisma.FrameworkGetPayload<{ include: typeof include }>;

export type PaginatedResult<T> = {
	data: T[];
	total: number;
	page: number;
	pageSize: number;
};

@Injectable()
export class ApiFrameworkService {
	constructor(
		private prismaService: PrismaService,
		private logger: LoggerService
	) {
		this.logger.setContext(ApiFrameworkService.name);
	}

	create(data: CreateFrameworkDTO) {
		return this.prismaService.framework.create({ data, include });
	}

	readOne(id: Framework["id"]) {
		return this.prismaService.framework.findUnique({
			where: { ...where, id },
			include,
		});
	}

	async readAll(query: QueryFrameworkDTO = {}): Promise<PaginatedResult<ReadOneFramework>> {
		const page = query.page ?? 1;
		const pageSize = query.pageSize ?? 10;
		const sortBy = query.sortBy ?? "id";
		const sortOrder = query.sortOrder ?? "asc";

		const filters: Prisma.FrameworkWhereInput = {
			...where,
			// LIKE est insensible à la casse pour l'ASCII sur SQLite (pas de `mode: "insensitive"`).
			...(query.name ? { name: { contains: query.name } } : {}),
			...(query.codingLanguageId != null ? { codingLanguageId: query.codingLanguageId } : {}),
			...(query.frameworkTypeId != null ? { frameworkTypeId: query.frameworkTypeId } : {}),
		};

		const [data, total] = await this.prismaService.$transaction([
			this.prismaService.framework.findMany({
				where: filters,
				include,
				orderBy: { [sortBy]: sortOrder },
				skip: (page - 1) * pageSize,
				take: pageSize,
			}),
			this.prismaService.framework.count({ where: filters }),
		]);

		return { data, total, page, pageSize };
	}

	update(id: Framework["id"], data: UpdateFrameworkDTO) {
		return this.prismaService.framework.update({
			where: { ...where, id },
			data,
			include,
		});
	}

	delete(id: Framework["id"]) {
		return this.prismaService.framework.update({
			where: { ...where, id },
			include,
			data: { deletedAt: new Date() },
		});
	}
}
