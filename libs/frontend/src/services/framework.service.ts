import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import {
	CreateFrameworkDTO,
	PaginatedResult,
	QueryFrameworkDTO,
	ReadOneFramework,
	UpdateFrameworkDTO,
} from "@nx-nestjs-angular-starter/api/framework";
import { BaseService } from "@nx-nestjs-angular-starter/connectit-shared-frontend";
import { environment } from "../environments/environment";

@Injectable({
	providedIn: "root",
})
export class FrameworkService extends BaseService<ReadOneFramework, CreateFrameworkDTO, UpdateFrameworkDTO, never> {
	constructor(httpClient: HttpClient) {
		super(`${environment.apiURL}/framework`, httpClient);
	}

	/**
	 * Récupère les frameworks de façon paginée et filtrée.
	 *
	 * Contourne le cache du BaseService (qui gère des listes E[]) car la réponse est paginée.
	 *
	 * @param query Les paramètres de pagination et de filtre
	 * @returns La page de résultats avec le total
	 */
	public readPaginated(query: QueryFrameworkDTO) {
		let params = new HttpParams();

		for (const [key, value] of Object.entries(query)) {
			if (value !== undefined && value !== null && value !== "") {
				params = params.set(key, String(value));
			}
		}

		return this.httpClient.get<PaginatedResult<ReadOneFramework>>(this.baseUrl, { params });
	}
}
