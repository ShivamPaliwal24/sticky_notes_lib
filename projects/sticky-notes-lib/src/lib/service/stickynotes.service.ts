import { Injectable } from '@angular/core';
import { RequestService } from './request.service';

@Injectable({
  providedIn: 'root',
})
export class StickynotesService {
  constructor(private restApi: RequestService) {}

  addNotes = (data: any) => {
    return this.restApi.request('POST', '/api/notes', data);
  };

  updateNotes = (id: any, data: any) => {
    return this.restApi.request('PUT', `/api/notes/${id}`, data);
  };

  deleteNotes = (id: any) => {
    return this.restApi.request('DELETE', `/api/notes/${id}`);
  };

  getNotesByIdAndPageCode(id?: number, pageCode?: string) {
    return this.restApi.get('/api/notes', {
      'id.equals': id,
      'pageCode.equals': pageCode,
    });
  }
}
