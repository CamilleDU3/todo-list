import {Component} from '@angular/core';
import {Todo, TodoService} from "./todo.service";
import {BehaviorSubject, Observable, Subject} from "rxjs";
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map, startWith, switchMap, take, takeUntil } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';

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
      <app-progress-bar *ngIf="listIsLoading"></app-progress-bar>
      <div 
        *ngFor="let todo of filteredTodosSubject$ | async"
        [class.disabled]="todo.disabled"
        (click)="!todo.disabled && removeTodo(todo)"
      >
        <app-todo-item [item]="todo"></app-todo-item>
      </div>
    </div>
  `,
  styleUrls: ['app.component.scss']
})
//TODO: use code formatter (prettier?) and a code quality checker (tslint?)
//TODO: move the div used for disabling the tag into todo-item.component.ts

export class AppComponent {
  private destroy$ = new Subject<void>();

  readonly todos$: Observable<Todo[]>;
  todosSubject$ = new BehaviorSubject<Todo[]>([]);
  filteredTodosSubject$ = new BehaviorSubject<Todo[]>([]);

  listIsLoading: boolean = true;
  searchControl = new FormControl('');

  constructor(private todoService: TodoService, private toastrService: ToastrService) {
    this.todos$ = todoService.getAll()
  }

  ngOnInit(){
    //TASK1 - turn off progress bar when items are loaded
    //Store the initial fetch to be used as the source of truth
    this.listIsLoading = true;
    this.todos$.pipe(take(1)).subscribe(todos => {
      this.todosSubject$.next(todos);
      this.filteredTodosSubject$.next(todos);
      this.listIsLoading = false;
    })

    //TASK2 - filter todos on new search 
    //Filtering on new searches and update display
    this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((query: string) => {
        return this.todosSubject$.pipe(
          map(
            todosSub => todosSub.filter(
              todoSub => todoSub.task.toLowerCase().includes(query.toLowerCase())
            )
          ),
        )
      })
    ).pipe(
      takeUntil(this.destroy$)
    ).subscribe(
      newFilteredTodos => this.filteredTodosSubject$.next(newFilteredTodos)
    );
  } 

  
  //TASK3 - delete todo on click
  removeTodo(todo: Todo){
    todo.disabled = true
     
    this.todoService.remove(todo.id).pipe(take(1)).subscribe({
      next: () => {
        //TODO: see if there's a way to remove the next with combineLatest or async pipe
        this.todosSubject$.next(this.todosSubject$.value.filter(t=> t.id !== todo.id))
        this.filteredTodosSubject$.next(this.filteredTodosSubject$.value.filter(t => t.id !== todo.id))
        this.toastrService.success(
          "'" + todo.task + "' has been removed successfully", 
          "SUCCESS !", {
            positionClass: 'toast-bottom-center',
            timeOut: 2000
          });
      },
      error: err => {
        this.toastrService.error(
          "An Error occured, while removing task '" + todo.task + "'.<br>" 
          + "Error : " + err + "<br>"
          + " Please try again",
          "ERROR !", {
            positionClass: 'toast-bottom-center',
            timeOut: 5000,
            enableHtml: true
        });
        todo.disabled = false;
      }
    })
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
