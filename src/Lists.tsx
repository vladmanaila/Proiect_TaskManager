import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useRef } from "react";
import logo from './assets/logo.png';
import "./Lists.css";

function Lists() {
  const { listCode } = useParams<{ listCode: string }>();
  const [listAdmin, setListAdmin] = useState<string | null>(null);

  type Task = {
    text: string;
    checked: boolean;
    checkedAt?: number;
  };

  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [listName, setListName] = useState("Loading...");
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const impersonatedUser = queryParams.get("as") || localStorage.getItem("currentUser");
  const currentUser = localStorage.getItem("currentUser");

  useEffect(() => {
    if (!currentUser || !impersonatedUser || !listCode) {
      navigate("/login");
      return;
    }

    // Caută numele listei pentru afișare (din toate listele din localStorage)
    const allKeys = Object.keys(localStorage).filter(k => k.startsWith("todoLists-"));
    for (const key of allKeys) {
      const lists = JSON.parse(localStorage.getItem(key) || "[]");
      const found = lists.find((l: any) => l.code === listCode);
      if (found) {
  setListName(found.name);
  setListAdmin(found.admin);
  break;
}
    }

    // Încarcă taskurile
    const saved = localStorage.getItem(`tasks-${impersonatedUser}-${listCode}`);
    if (saved) {
      const parsed: Task[] = JSON.parse(saved);

      // Filtrare taskuri expirate
      const now = Date.now();
      const filtered = parsed.filter(task => {
  if (!task.checked) return true;
  if (!task.checkedAt) return false; // Dacă e bifat, dar nu are timestamp => îl ștergem
  const daysPassed = (now - task.checkedAt) / (1000 * 60 * 60 * 24);
  return daysPassed < 15;
});

      setTasks(filtered);

      // Resalvăm lista filtrată
      localStorage.setItem(
        `tasks-${impersonatedUser}-${listCode}`,
        JSON.stringify(filtered)
      );
    }
  }, [currentUser, impersonatedUser, listCode, navigate]);

  useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      setOpenTaskMenuIndex(null);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

  const addTask = () => {
    if (newTask.trim() === "") return;
    const newTaskObj: Task = { text: newTask.trim(), checked: false };
    const updated = [...tasks, newTaskObj];
    setTasks(updated);
    setNewTask("");
    localStorage.setItem(
      `tasks-${impersonatedUser}-${listCode}`,
      JSON.stringify(updated)
    );
  };

  const toggleTask = (index: number) => {
  const updated = [...tasks];
  const task = updated[index];
  task.checked = !task.checked;

  if (task.checked) {
    task.checkedAt = Date.now(); // Salvează momentul bifării
  } else {
    delete task.checkedAt; // Șterge complet dacă e debifat
  }

  setTasks(updated);
  localStorage.setItem(
    `tasks-${impersonatedUser}-${listCode}`,
    JSON.stringify(updated)
  );
};

const [openTaskMenuIndex, setOpenTaskMenuIndex] = useState<number | null>(null);

const deleteTask = (index: number) => {
  const updated = tasks.filter((_, i) => i !== index);
  setTasks(updated);
  localStorage.setItem(
    `tasks-${impersonatedUser}-${listCode}`,
    JSON.stringify(updated)
  );
  setOpenTaskMenuIndex(null);
};

const menuRef = useRef<HTMLDivElement>(null);

  return (
    <div className="list-page">
      <img src={logo} alt="Logo" className="corner-logo" />
      <h1 className="list-title">
  {listName}
  {impersonatedUser !== currentUser && (
    <span className="member-list-tag"> – {impersonatedUser}'s list</span>
  )}
</h1>
      <div className="task-container">
        {tasks.map((task, index) => (
  <div
    key={index}
    className={`task-row ${task.checked ? "done" : ""}`}
  >
    <input
      type="checkbox"
      checked={task.checked}
      onChange={() => toggleTask(index)}
    />
    <span>{task.text}</span>

    {/* Buton 3 puncte */}
    <button
      className="task-menu-button"
      onClick={() =>
        setOpenTaskMenuIndex(openTaskMenuIndex === index ? null : index)
      }
    >
      ⋮
    </button>

    {openTaskMenuIndex === index && (
  <div ref={menuRef} className="task-menu">
    <button onClick={() => deleteTask(index)}>Delete task</button>
  </div>
)}
  </div>
))}

        <div className="add-task-row">
          <input
            type="text"
            placeholder="New task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
          />
          <button onClick={addTask}>Add</button>
        </div>
      </div>
      {currentUser === listAdmin && listName !== "My list" && (
  <div className="list-code-display">
    List code: <span>{listCode}</span>
  </div>
)}
    </div>
  );
}

export default Lists;



//