import { CommonModule } from '@angular/common';
import { Component, Input, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { SidebarModule } from 'primeng/sidebar';
import { EditorModule } from 'primeng/editor';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { CommonMessageService, modules, noWhitespaceValidator } from '../service/common.service';
import { Loading } from '../service/loading';
import { StickynotesService } from '../service/stickynotes.service';

@Component({
  selector: 'lib-sticky-notes-component',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ToastModule,
    SidebarModule,
    EditorModule,
    ButtonModule,
    TooltipModule,
    InputTextModule,
  ],
  templateUrl: './sticky-notes-component.html',
  styleUrl: './sticky-notes-component.css',
  standalone: true,
})
export class StickyNotesComponent {
  @Input() id?: number;
  @Input() pageCode?: string;
  @Input() title = '';
  @Input() viewOnly = false;

  notesForm!: FormGroup;
  masterData: any;
  modules = modules;
  visible = false;
  hasExistingNotes = false;

  generalTexts: any = {
    saveButton: { labelId: 'L_SAVE' },
    recordUpdated: { labelId: 'L_RECORD_UPDATED' },
    savedMsg: { labelId: 'L_SAVED' },
    mandatory: { labelId: 'L_MANDATORY_MSG' },
    notesButton: { labelId: 'L_NOTES' },
    titleLabel: { labelId: 'L_TITLE' },
    deleteButton: { labelId: 'L_DELETE' },
    deleteConfirm: { labelId: 'L_DELETE_CONFIRM' },
    deletedMsg: { labelId: 'L_DELETED' },
  };

  constructor(
    private fb: FormBuilder,
    private loading: Loading,
    private stickynotesService: StickynotesService,
    private commonMessageService: CommonMessageService,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pageCode'] || changes['id']) {
      this.resetFormState();
      this.getNotes();
    }
  }

  ngOnInit(): void {
    // Set default labels if not already set
    Object.keys(this.generalTexts).forEach((key) => {
      if (!this.generalTexts[key].label) {
        this.generalTexts[key].label = this.getDefaultLabel(this.generalTexts[key].labelId);
      }
    });

    this.notesForm = this.fb.group({
      title: [null, [Validators.required]],
      notes: [null, [Validators.required, noWhitespaceValidator]],
    });
    if (this.viewOnly) {
      this.notesForm.disable();
    }
  }

  private getDefaultLabel(labelId: string): string {
    const defaultLabels: { [key: string]: string } = {
      L_SAVE: 'Save',
      L_RECORD_UPDATED: 'Record Updated',
      L_SAVED: 'Saved Successfully',
      L_MANDATORY_MSG: 'Please fill all required fields',
      L_NOTES: 'Notes',
      L_TITLE: 'Title',
      L_DELETE: 'Delete',
      L_DELETE_CONFIRM: 'Are you sure you want to delete?',
      L_DELETED: 'Deleted Successfully',
    };
    return defaultLabels[labelId] || labelId;
  }

  toggleEditor(): void {
    if (!this.visible) {
      if (!this.id || !this.pageCode) {
        this.commonMessageService.error('add', 'ID and Page Code are required');
        return;
      }
      this.getNotes();
      this.visible = true;
    } else {
      this.visible = false;
    }
  }

  onSidebarHide(): void {
    this.visible = false;
  }

  getNotes(): void {
    this.loading.show();
    this.stickynotesService.getNotesByIdAndPageCode(this.id, this.pageCode).subscribe(
      (res: any) => {
        const notes = res?.body?.[0];
        if (notes) {
          this.masterData = notes;
          this.hasExistingNotes = true;
          this.notesForm.patchValue({
            title: notes?.title || null,
            notes: notes?.notes || '',
          });
        } else {
          this.masterData = null;
          this.hasExistingNotes = false;
          this.notesForm.patchValue({
            title: null,
            notes: '',
          });
        }
        this.loading.hide();
      },
      () => this.loading.hide(),
    );
  }

  save(): void {
    const formValue = this.notesForm.getRawValue();
    const finalText = new DOMParser()
      .parseFromString(formValue.notes || '', 'text/html')
      .body.textContent?.trim();

    if (this.notesForm.invalid || !finalText || finalText.length === 0) {
      this.commonMessageService.error(
        'add',
        this.generalTexts.mandatory?.label || 'Please fill all required fields',
      );
      return;
    }

    this.loading.show();

    const isEdit = this.masterData?.id && this.masterData?.pageCode === this.pageCode;

    const payload: any = {
      title: formValue.title,
      notes: formValue.notes,
      pageCode: this.pageCode,
      id: this.id,
    };

    // Include id only when updating
    if (isEdit && this.masterData?.id) {
      payload.id = this.masterData.id;
    }

    const successMsg = isEdit
      ? this.generalTexts.recordUpdated?.label || 'Updated successfully'
      : this.generalTexts.savedMsg?.label || 'Saved successfully';

    const request$ = isEdit
      ? this.stickynotesService.updateNotes(this.masterData.id, payload)
      : this.stickynotesService.addNotes(payload);

    request$.subscribe({
      next: (response: any) => {
        this.commonMessageService.success(isEdit ? 'update' : 'add', successMsg);
        this.hasExistingNotes = true;

        if (response) {
          this.masterData = response;
        }

        this.loading.hide();
        // this.visible = false;
      },
      error: (error: any) => {
        this.commonMessageService.error('add', error?.error?.message || 'Failed to save notes');
        this.loading.hide();
      },
    });
  }

  deleteNotes(): void {
    if (!this.masterData?.id) {
      this.commonMessageService.error('delete', 'No notes to delete');
      return;
    }

    this.loading.show();

    this.stickynotesService.deleteNotes(this.masterData.id).subscribe({
      next: () => {
        this.commonMessageService.success(
          'delete',
          this.generalTexts.deletedMsg?.label || 'Deleted successfully',
        );
        this.hasExistingNotes = false;
        this.masterData = null;
        this.notesForm.patchValue({
          title: null,
          notes: '',
        });
        this.loading.hide();
        this.visible = false;
      },
      error: (error: any) => {
        this.commonMessageService.error(
          'delete',
          error?.error?.message || 'Failed to delete notes',
        );
        this.loading.hide();
      },
    });
  }

  private resetFormState(): void {
    this.masterData = null;
    this.hasExistingNotes = false;

    if (this.notesForm) {
      this.notesForm.reset({
        title: null,
        notes: '',
      });
    }
  }
}
