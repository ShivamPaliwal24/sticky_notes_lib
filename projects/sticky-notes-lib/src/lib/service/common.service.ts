import {
    FormControl,
} from '@angular/forms';
import { Injectable } from '@angular/core';
import {MessageService} from 'primeng/api';

@Injectable({
    providedIn: 'root',
})
export class CommonService {
    constructor() {}
}

@Injectable({
    providedIn: 'root',
})
export class CommonMessageService {
    constructor(private messageService: MessageService) {}

    /**
     * Show success toast message
     */
    success(action: string, message: string): void {
        this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: message,
            life: 3000
        });
    }

    /**
     * Show error toast message
     */
    error(action: string, message: string): void {
        this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: message,
            life: 5000
        });
    }

    /**
     * Show info toast message
     */
    info(action: string, message: string): void {
        this.messageService.add({
            severity: 'info',
            summary: 'Info',
            detail: message,
            life: 3000
        });
    }

    /**
     * Show warning toast message
     */
    warning(action: string, message: string): void {
        this.messageService.add({
            severity: 'warn',
            summary: 'Warning',
            detail: message,
            life: 4000
        });
    }

    /**
     * Clear all toast messages
     */
    clear(): void {
        this.messageService.clear();
    }
}

export function noWhitespaceValidator(control: FormControl) {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
        return null;
    }
    return typeof value === 'string' && value.trim().length === 0
        ? { nospace: true }
        : null;
}

export const modules = {
    toolbar: [
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ script: 'sub' }, { script: 'super' }],
        [{ indent: '-1' }, { indent: '+1' }],
        [{ direction: 'rtl' }],
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ color: [] }, { background: [] }],
        [{ font: [] }],
        [{ align: [] }],
        ['clean'],
        ['link'],
    ],
};