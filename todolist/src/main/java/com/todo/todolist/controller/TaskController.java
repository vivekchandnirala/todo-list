package com.todo.todolist.controller;

import com.todo.todolist.model.Task;
import com.todo.todolist.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Comparator;
 
@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {

    @Autowired
    private TaskRepository taskRepository;

    @PostMapping("/add")
    public Task addTask(@RequestBody Task task) {
        return taskRepository.save(task);
    }

    @GetMapping("/user/{userId}")
    public List<Task> getTasks(
            @PathVariable Long userId,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sortBy) {
        
        List<Task> tasks = taskRepository.findByUserId(userId);

        if (priority != null) {
            tasks = tasks.stream().filter(t -> t.getPriority().equalsIgnoreCase(priority)).collect(Collectors.toList());
        }
        if (status != null) {
            tasks = tasks.stream().filter(t -> t.getStatus().equalsIgnoreCase(status)).collect(Collectors.toList());
        }

        if ("deadline".equalsIgnoreCase(sortBy)) {
            tasks.sort(Comparator.comparing(Task::getDeadline, Comparator.nullsLast(Comparator.naturalOrder())));
        } else if ("priority".equalsIgnoreCase(sortBy)) {
            tasks.sort(Comparator.comparing(Task::getPriority));
        }

        return tasks;
    }

    @DeleteMapping("/delete/{id}")
    public String deleteTask(@PathVariable Long id) {
        taskRepository.deleteById(id);
        return "Task deleted!";
    }
}