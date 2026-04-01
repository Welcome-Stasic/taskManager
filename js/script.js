import { tasks } from "./mock.js";

class Sprint {
  constructor() {
    this.tasks = tasks;
    this.tasksMap = new Map(tasks.map((task) => [task.id, task]));
  }

  sprintTask() {
    return this.tasks.filter((task) => {
      if (task.status !== "todo") {
        return false;
      }
      if (
        !task.dependsOn.every((id) => this.tasksMap.get(id)?.status === "done")
      ) {
        return false;
      }
      return true;
    });
  }
  sortTasks() {
    return this.sprintTask().sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      return a.estimate - b.estimate;
    });
  }
  devWorkload() {
    return this.tasks.reduce((a, b) => {
      const dev = b.assignee;
      if (!a[dev]) {
        a[dev] = 0;
      }
      if (b.status !== "done") {
        a[dev] += b.estimate;
      }
      return a;
    }, {});
  }
  overloadDev() {
    return Object.entries(this.devWorkload())
      .filter(([n, h]) => h > 10)
      .map(([n]) => n);
  }
  finalSprint() {
    const sprint = [];
    let hours = 0;
    for (const task of [...this.sortTasks()]) {
      if (hours + task.estimate <= 15) {
        sprint.push(task);
        hours += task.estimate;
      }
    }
    return {
      tasks: sprint,
      hours: hours,
    };
  }
}
const sprint = new Sprint();
console.log("Исходный массив: ", sprint.tasks);
console.log("-------------------------------------");
console.log("Доступные задачи: ", sprint.sprintTask());
console.log("Отсортированные задачи: ", sprint.sortTasks());
console.log("Нагрузка по разработчикам: ", sprint.devWorkload());
console.log("Перегруженные: ", sprint.overloadDev());
console.log("Финальный спринт: ", sprint.finalSprint().tasks);
console.log("Общий объём спринта: ", sprint.finalSprint().hours);
