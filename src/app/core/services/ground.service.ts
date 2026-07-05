import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Ground {
  id: number;
  name: string;
  address: string | null;
  city: string | null;
  contactPhone: string | null;
  createdById: number;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

const API = 'http://localhost:4000/api/grounds';

@Injectable({ providedIn: 'root' })
export class GroundService {
  constructor(private http: HttpClient) {}

  list(search?: string): Observable<{ grounds: Ground[] }> {
    const url = search ? `${API}?search=${encodeURIComponent(search)}` : API;
    return this.http.get<{ grounds: Ground[] }>(url);
  }

  create(payload: { name: string; address?: string; city?: string; contactPhone?: string }): Observable<{ ground: Ground }> {
    return this.http.post<{ ground: Ground }>(API, payload);
  }

  get(id: number): Observable<{ ground: Ground }> {
    return this.http.get<{ ground: Ground }>(`${API}/${id}`);
  }

  update(id: number, payload: { name?: string; address?: string; city?: string; contactPhone?: string }): Observable<{ ground: Ground }> {
    return this.http.put<{ ground: Ground }>(`${API}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }
}