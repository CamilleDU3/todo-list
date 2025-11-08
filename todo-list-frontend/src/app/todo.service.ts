import { HttpClient } from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from "rxjs";

export interface Todo {
  id: number;
  task: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  disabled?: boolean
}

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private apiTodoUrl = 'http://localhost:8099/api/todo'

  constructor(private http: HttpClient){}

  getAll(): Observable<Todo[]> {
    return this.http.get<Todo[]>(this.apiTodoUrl)
  }

  remove(id: number): Observable<void> {
    return new Observable<void>(observer => {
      setTimeout(() => {
        if (Math.random() < .8) {
          this.http.delete<void>(`${this.apiTodoUrl}/${id}`).subscribe({
            next: () => observer.next(),
            error: err => observer.error(err),
            complete: () => observer.complete()
          });
        } else {
          observer.error('Failed');
          observer.complete();
        }
      }, 2_000)
    })
  }
}
