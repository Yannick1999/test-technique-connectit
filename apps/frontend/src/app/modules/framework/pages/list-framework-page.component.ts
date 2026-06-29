import { CommonModule } from "@angular/common";
import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Params, Router, RouterModule } from "@angular/router";
import { ReadOneFramework } from "@nx-nestjs-angular-starter/api/framework";
import { ReadOneCodingLanguage } from "@nx-nestjs-angular-starter/api/coding-language";
import { ReadOneFrameworkType } from "@nx-nestjs-angular-starter/api/framework-type";
import {
	CodingLanguageService,
	FrameworkService,
	FrameworkTypeService,
	TopbarService,
} from "@nx-nestjs-angular-starter/frontend-shared";
import { ButtonModule } from "primeng/button";
import { DropdownModule } from "primeng/dropdown";
import { InputTextModule } from "primeng/inputtext";
import { TableModule, type TableLazyLoadEvent } from "primeng/table";
import { TooltipModule } from "primeng/tooltip";
import { Subject, debounceTime, takeUntil } from "rxjs";

const DEFAULT_PAGE_SIZE = 10;

@Component({
	selector: "app-list-framework-page",
	standalone: true,
	imports: [
		CommonModule,
		FormsModule,
		RouterModule,
		TableModule,
		DropdownModule,
		InputTextModule,
		ButtonModule,
		TooltipModule,
	],
	template: `
		<div class="flex flex-col gap-4">
			<!-- Barre de filtres -->
			<div class="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
				<div class="flex flex-col gap-1">
					<label class="text-xs font-medium text-slate-500" for="filter-name">Nom</label>
					<input
						id="filter-name"
						pInputText
						type="text"
						placeholder="Rechercher…"
						[(ngModel)]="filters.name"
						(ngModelChange)="nameChange$.next($event)"
					/>
				</div>

				<div class="flex flex-col gap-1">
					<label class="text-xs font-medium text-slate-500">Langage</label>
					<p-dropdown
						[options]="codingLanguages"
						optionLabel="name"
						optionValue="id"
						placeholder="Tous"
						[showClear]="true"
						[(ngModel)]="filters.codingLanguageId"
						(onChange)="onFilterChange()"
					/>
				</div>

				<div class="flex flex-col gap-1">
					<label class="text-xs font-medium text-slate-500">Type</label>
					<p-dropdown
						[options]="frameworkTypes"
						optionLabel="name"
						optionValue="id"
						placeholder="Tous"
						[showClear]="true"
						[(ngModel)]="filters.frameworkTypeId"
						(onChange)="onFilterChange()"
					/>
				</div>

				<button
					pButton
					type="button"
					label="Réinitialiser"
					icon="bi bi-arrow-counterclockwise"
					class="p-button-outlined"
					(click)="resetFilters()"
				></button>

				<button
					pButton
					type="button"
					label="Nouveau framework"
					icon="bi bi-plus-lg"
					class="ml-auto"
					routerLink="new"
				></button>
			</div>

			<!-- Tableau -->
			<p-table
				[value]="frameworks"
				[lazy]="true"
				(onLazyLoad)="onLazyLoad($event)"
				[paginator]="true"
				[rows]="pageSize"
				[first]="first"
				[totalRecords]="total"
				[loading]="loading"
				[rowsPerPageOptions]="[10, 20, 50]"
				[showCurrentPageReport]="true"
				currentPageReportTemplate="{first} à {last} sur {totalRecords}"
				styleClass="rounded-lg border border-slate-200 bg-white shadow-sm"
			>
				<ng-template pTemplate="header">
					<tr>
						<th style="width: 5rem"></th>
						<th>Nom</th>
						<th>Langage</th>
						<th>Type</th>
						<th>Date de sortie</th>
						<th style="width: 6rem"></th>
					</tr>
				</ng-template>

				<ng-template pTemplate="body" let-framework>
					<tr class="cursor-pointer" (click)="goToEdit(framework.id)">
						<td>
							<img
								*ngIf="framework.img"
								[src]="framework.img"
								[alt]="framework.name"
								class="h-8 w-8 object-contain"
								(error)="onImgError($event)"
							/>
						</td>
						<td class="font-medium text-slate-800">{{ framework.name }}</td>
						<td>{{ framework.codingLanguage.name }}</td>
						<td>{{ framework.frameworkType.name }}</td>
						<td>{{ framework.releasedAt | date: "dd/MM/yyyy" }}</td>
						<td>
							<button
								pButton
								type="button"
								icon="bi bi-pencil"
								class="p-button-text"
								pTooltip="Modifier"
								[routerLink]="[framework.id, 'edit']"
								(click)="$event.stopPropagation()"
							></button>
						</td>
					</tr>
				</ng-template>

				<ng-template pTemplate="emptymessage">
					<tr>
						<td colspan="6">
							<div class="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
								<i class="bi bi-box-seam text-4xl"></i>
								<p class="text-sm">Aucun framework trouvé.</p>
							</div>
						</td>
					</tr>
				</ng-template>
			</p-table>
		</div>
	`,
})
export class ListFrameworkPageComponent implements OnInit, OnDestroy {
	frameworks: ReadOneFramework[] = [];
	codingLanguages: ReadOneCodingLanguage[] = [];
	frameworkTypes: ReadOneFrameworkType[] = [];

	total = 0;
	first = 0;
	pageSize = DEFAULT_PAGE_SIZE;
	loading = true;

	filters: { name: string; codingLanguageId: number | null; frameworkTypeId: number | null } = {
		name: "",
		codingLanguageId: null,
		frameworkTypeId: null,
	};

	readonly nameChange$ = new Subject<string>();
	private readonly destroy$ = new Subject<void>();

	constructor(
		private frameworkService: FrameworkService,
		private codingLanguageService: CodingLanguageService,
		private frameworkTypeService: FrameworkTypeService,
		private topbarService: TopbarService,
		private route: ActivatedRoute,
		private router: Router
	) {
		this.topbarService.setHeader("Frameworks");
	}

	ngOnInit() {
		// Listes déroulantes alimentées par l'API.
		this.codingLanguageService
			.readAll()
			.pipe(takeUntil(this.destroy$))
			.subscribe(languages => (this.codingLanguages = languages));
		this.frameworkTypeService
			.readAll()
			.pipe(takeUntil(this.destroy$))
			.subscribe(types => (this.frameworkTypes = types));

		// Recherche par nom avec debounce.
		this.nameChange$.pipe(debounceTime(300), takeUntil(this.destroy$)).subscribe(() => this.onFilterChange());

		// L'URL est la source de vérité : tout changement de query params déclenche un chargement.
		this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => this.loadFromParams(params));
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	/** Lit l'état depuis les query params puis interroge l'API. */
	private loadFromParams(params: Params) {
		const page = Math.max(1, Number(params["page"]) || 1);
		this.pageSize = Math.max(1, Number(params["pageSize"]) || DEFAULT_PAGE_SIZE);
		this.first = (page - 1) * this.pageSize;

		this.filters = {
			name: params["name"] ?? "",
			codingLanguageId: params["codingLanguageId"] != null ? Number(params["codingLanguageId"]) : null,
			frameworkTypeId: params["frameworkTypeId"] != null ? Number(params["frameworkTypeId"]) : null,
		};

		this.loading = true;
		this.frameworkService
			.readPaginated({
				page,
				pageSize: this.pageSize,
				name: this.filters.name || undefined,
				codingLanguageId: this.filters.codingLanguageId ?? undefined,
				frameworkTypeId: this.filters.frameworkTypeId ?? undefined,
			})
			.pipe(takeUntil(this.destroy$))
			.subscribe(result => {
				this.frameworks = result.data;
				this.total = result.total;
				this.loading = false;
			});
	}

	/** Pagination : déclenchée par le paginator du p-table. */
	onLazyLoad(event: TableLazyLoadEvent) {
		const rows = event.rows ?? this.pageSize;
		const page = Math.floor((event.first ?? 0) / rows) + 1;
		this.updateQuery({ page, pageSize: rows });
	}

	/** Changement de filtre : on revient à la page 1. */
	onFilterChange() {
		this.updateQuery({
			page: 1,
			name: this.filters.name || null,
			codingLanguageId: this.filters.codingLanguageId,
			frameworkTypeId: this.filters.frameworkTypeId,
		});
	}

	resetFilters() {
		this.router.navigate([], { relativeTo: this.route, queryParams: {} });
	}

	goToEdit(id: number) {
		this.router.navigate([id, "edit"], { relativeTo: this.route });
	}

	onImgError(event: Event) {
		(event.target as HTMLImageElement).style.display = "none";
	}

	/** Met à jour l'URL (valeurs nulles/vides retirées) ; la souscription queryParams recharge. */
	private updateQuery(changes: Params) {
		const queryParams: Params = {};

		for (const [key, value] of Object.entries(changes)) {
			queryParams[key] = value === null || value === "" ? null : value;
		}

		this.router.navigate([], {
			relativeTo: this.route,
			queryParams,
			queryParamsHandling: "merge",
		});
	}
}
