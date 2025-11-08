

package com.todo.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.todo.service.TodoService;
import com.todo.model.Todo;


@RestController
@RequestMapping("/todo")
public class TodoController {
    TodoService todoService;
    public TodoController(TodoService todoService){
        this.todoService = todoService;
    }

    //TODO: let the globalExceptionHandler handle the translation of service return value into http code
    @GetMapping
    public ResponseEntity<List<Todo>> getAll() {
        try {
            List<Todo> todos = todoService.getAllTodos();
            if (todos.isEmpty()){
                return new ResponseEntity<>(HttpStatus.NO_CONTENT);
            }
            return new ResponseEntity<>(todos, HttpStatus.OK);
        } catch (Exception e) {
            //TODO: add a log
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("{id}")
    public ResponseEntity<HttpStatus> delete(@PathVariable("id") Long id) {
        todoService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}