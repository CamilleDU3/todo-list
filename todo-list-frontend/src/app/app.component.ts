import {Component} from '@angular/core';
import {Todo, TodoService} from "./todo.service";
import {Observable} from "rxjs";
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, finalize, map, startWith, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  template: `
    <div class="title">
      <h1>
        A list of TODOs
      </h1>
    </div>
    <div class="list">
      <label for="search">Search...</label>
      <input id="search" type="text" [formControl]="searchControl">
      <app-progress-bar *ngIf="loadingOngoing"></app-progress-bar>
      <div 
        *ngFor="let todo of filteredTodos$ | async"
        [class.disabled]="todo.disabled"
        (click)="!todo.disabled && removeTodo(todo)"
      >
        <app-todo-item [item]="todo"></app-todo-item>
      </div>
    </div>
  `,
  styleUrls: ['app.component.scss']
})
export class AppComponent {

  readonly todos$: Observable<Todo[]>;
  filteredTodos$: Observable<Todo[]>;

  loadingOngoing: boolean = true;
  searchControl = new FormControl('');

  constructor(private todoService: TodoService) {
    this.todos$ = todoService.getAll()
    this.filteredTodos$ = this.todos$
  }

  ngOnInit(){
    this.filteredTodos$ = this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => {
        this.loadingOngoing = true;
      }),
      switchMap((query) => {
        return this.todos$.pipe(
            map(todos => todos.filter(todo => todo.task.toLowerCase().includes(query))),
            finalize(() => {this.loadingOngoing = false;}),
          )
      })
    )
  }

  removeTodo(todo: Todo){
    console.log(todo.task)
    todo.disabled = true;
    this.todoService.remove(todo.id).subscribe({
      error: () => todo.disabled = false,
      complete: () => this.filteredTodos$ = this.todoService.getAll()
    })
  }
}
