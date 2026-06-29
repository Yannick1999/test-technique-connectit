import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { CreateFrameworkDTO, ReadOneFramework } from "@nx-nestjs-angular-starter/api/framework";
import { ReadOneCodingLanguage } from "@nx-nestjs-angular-starter/api/coding-language";
import { ReadOneFrameworkType } from "@nx-nestjs-angular-starter/api/framework-type";
import { ButtonModule } from "primeng/button";
import { CalendarModule } from "primeng/calendar";
import { DropdownModule } from "primeng/dropdown";
import { InputTextModule } from "primeng/inputtext";

@Component({
	selector: "app-framework-form",
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, InputTextModule, DropdownModule, CalendarModule, ButtonModule],
	template: `
		<form
			[formGroup]="form"
			(ngSubmit)="onSubmit()"
			class="flex max-w-2xl flex-col gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
		>
			<!-- Nom -->
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium text-slate-700" for="name">Nom</label>
				<input id="name" pInputText type="text" formControlName="name" placeholder="ex : Angular" />
				<small class="text-red-500" *ngIf="isInvalid('name')">Le nom est requis.</small>
			</div>

			<!-- Image (URL) -->
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium text-slate-700" for="img">Image (URL)</label>
				<input id="img" pInputText type="text" formControlName="img" placeholder="https://…" />
				<small class="text-red-500" *ngIf="isInvalid('img')">L'URL de l'image est requise.</small>
			</div>

			<!-- Langage -->
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium text-slate-700">Langage de programmation</label>
				<p-dropdown
					[options]="codingLanguages"
					optionLabel="name"
					optionValue="id"
					placeholder="Sélectionner…"
					formControlName="codingLanguageId"
				/>
				<small class="text-red-500" *ngIf="isInvalid('codingLanguageId')">Le langage est requis.</small>
			</div>

			<!-- Type -->
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium text-slate-700">Type de framework</label>
				<p-dropdown
					[options]="frameworkTypes"
					optionLabel="name"
					optionValue="id"
					placeholder="Sélectionner…"
					formControlName="frameworkTypeId"
				/>
				<small class="text-red-500" *ngIf="isInvalid('frameworkTypeId')">Le type est requis.</small>
			</div>

			<!-- Date de sortie -->
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium text-slate-700">Date de sortie</label>
				<p-calendar
					formControlName="releasedAt"
					dateFormat="dd/mm/yy"
					[showIcon]="true"
					[maxDate]="today"
					appendTo="body"
				/>
				<small class="text-red-500" *ngIf="isInvalid('releasedAt')">La date de sortie est requise.</small>
			</div>

			<!-- Actions -->
			<div class="mt-2 flex justify-end gap-2">
				<button
					pButton
					type="button"
					label="Annuler"
					class="p-button-outlined"
					[disabled]="submitting"
					(click)="cancel.emit()"
				></button>
				<button
					pButton
					type="submit"
					[label]="framework ? 'Enregistrer' : 'Créer'"
					icon="bi bi-check-lg"
					[disabled]="submitting"
				></button>
			</div>
		</form>
	`,
})
export class FrameworkFormComponent implements OnInit, OnChanges {
	@Input() framework?: ReadOneFramework | null;
	@Input() codingLanguages: ReadOneCodingLanguage[] = [];
	@Input() frameworkTypes: ReadOneFrameworkType[] = [];
	@Input() submitting = false;

	@Output() save = new EventEmitter<CreateFrameworkDTO>();
	@Output() cancel = new EventEmitter<void>();

	readonly today = new Date();

	form = this.fb.group({
		name: ["", Validators.required],
		img: ["", Validators.required],
		codingLanguageId: [null as number | null, Validators.required],
		frameworkTypeId: [null as number | null, Validators.required],
		releasedAt: [null as Date | null, Validators.required],
	});

	constructor(private fb: FormBuilder) {}

	ngOnInit() {
		this.patchFromFramework();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["framework"]) {
			this.patchFromFramework();
		}
	}

	isInvalid(controlName: string) {
		const control = this.form.get(controlName);
		return !!control && control.invalid && (control.dirty || control.touched);
	}

	onSubmit() {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}

		const { name, img, codingLanguageId, frameworkTypeId, releasedAt } = this.form.getRawValue();

		// Les Validators.required garantissent des valeurs non nulles ici.
		if (name == null || img == null || codingLanguageId == null || frameworkTypeId == null || releasedAt == null) {
			return;
		}

		this.save.emit({
			name,
			img,
			codingLanguageId,
			frameworkTypeId,
			// L'API attend une date ISO (IsDateString) ; p-calendar fournit un objet Date.
			releasedAt: releasedAt.toISOString() as unknown as Date,
		});
	}

	private patchFromFramework() {
		if (!this.framework) return;

		this.form.patchValue({
			name: this.framework.name,
			img: this.framework.img,
			codingLanguageId: this.framework.codingLanguageId,
			frameworkTypeId: this.framework.frameworkTypeId,
			releasedAt: new Date(this.framework.releasedAt),
		});
	}
}
