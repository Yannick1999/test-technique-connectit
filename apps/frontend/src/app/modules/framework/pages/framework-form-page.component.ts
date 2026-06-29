import { CommonModule } from "@angular/common";
import { Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { CreateFrameworkDTO, ReadOneFramework } from "@nx-nestjs-angular-starter/api/framework";
import { ReadOneCodingLanguage } from "@nx-nestjs-angular-starter/api/coding-language";
import { ReadOneFrameworkType } from "@nx-nestjs-angular-starter/api/framework-type";
import {
	CodingLanguageService,
	FrameworkService,
	FrameworkTypeService,
	TopbarService,
} from "@nx-nestjs-angular-starter/frontend-shared";
import { MessageService } from "primeng/api";
import { Subject, takeUntil } from "rxjs";
import { FrameworkFormComponent } from "../components/framework-form.component";

@Component({
	selector: "app-framework-form-page",
	standalone: true,
	imports: [CommonModule, FrameworkFormComponent],
	template: `
		<app-framework-form
			[framework]="framework"
			[codingLanguages]="codingLanguages"
			[frameworkTypes]="frameworkTypes"
			[submitting]="submitting"
			(save)="onSave($event)"
			(cancel)="onCancel()"
		/>
	`,
})
export class FrameworkFormPageComponent implements OnInit, OnDestroy {
	framework?: ReadOneFramework | null;
	codingLanguages: ReadOneCodingLanguage[] = [];
	frameworkTypes: ReadOneFrameworkType[] = [];
	submitting = false;

	private frameworkId?: number;
	private readonly destroy$ = new Subject<void>();

	constructor(
		private frameworkService: FrameworkService,
		private codingLanguageService: CodingLanguageService,
		private frameworkTypeService: FrameworkTypeService,
		private topbarService: TopbarService,
		private messageService: MessageService,
		private route: ActivatedRoute,
		private router: Router
	) {}

	ngOnInit() {
		// Options des listes déroulantes.
		this.codingLanguageService
			.readAll()
			.pipe(takeUntil(this.destroy$))
			.subscribe(languages => (this.codingLanguages = languages));
		this.frameworkTypeService
			.readAll()
			.pipe(takeUntil(this.destroy$))
			.subscribe(types => (this.frameworkTypes = types));

		// Mode édition si un :id est présent dans l'URL.
		const idParam = this.route.snapshot.paramMap.get("id");
		if (idParam) {
			this.frameworkId = Number(idParam);
			this.topbarService.setHeader("Modifier le framework");
			this.frameworkService
				.readOne(this.frameworkId, { source: "server-only" })
				.pipe(takeUntil(this.destroy$))
				.subscribe(framework => (this.framework = framework));
		} else {
			this.topbarService.setHeader("Nouveau framework");
		}
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	async onSave(dto: CreateFrameworkDTO) {
		this.submitting = true;
		try {
			if (this.frameworkId != null) {
				await this.frameworkService.update(this.frameworkId, dto);
				this.messageService.add({ severity: "success", summary: "Framework modifié" });
			} else {
				await this.frameworkService.create(dto);
				this.messageService.add({ severity: "success", summary: "Framework créé" });
			}
			this.router.navigate(["/app/frameworks"]);
		} catch {
			this.messageService.add({
				severity: "error",
				summary: "Erreur",
				detail: "L'enregistrement a échoué.",
			});
		} finally {
			this.submitting = false;
		}
	}

	onCancel() {
		this.router.navigate(["/app/frameworks"]);
	}
}
