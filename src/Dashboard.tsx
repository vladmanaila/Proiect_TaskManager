import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import logo from './assets/logo.png';
import profilePic from './assets/profilePic.png';

// Tipul pentru o listă
type TodoList = {
  name: string;
  code: string;
  admin: string;
  members: string[];
};

function Dashboard() {
  const [todoLists, setTodoLists] = useState<TodoList[]>([]);
  const [showListModal, setShowListModal] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const navigate = useNavigate();

  const currentUser = localStorage.getItem("currentUser");

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
    } else {
      const stored = localStorage.getItem(`todoLists-${currentUser}`);
      if (stored) {
        setTodoLists(JSON.parse(stored));
      } else {
        const defaultList: TodoList = {
          name: "My list",
          code: `__PRIVATE__-${currentUser}`,
          admin: currentUser,
          members: [],
        };
        localStorage.setItem(`todoLists-${currentUser}`, JSON.stringify([defaultList]));
        setTodoLists([defaultList]);
      }
    }
  }, [currentUser, navigate]);

  useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      setOpenMenuIndex(null);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

  // Generator de coduri unice
  const generateCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

  // Creare sau alăturare listă
  const handleCreateOrJoin = () => {
    if (!currentUser) return;

    if (joinCode) {
      const allKeys = Object.keys(localStorage).filter(k => k.startsWith("todoLists-"));
      let joined = false;

      for (const key of allKeys) {
        const lists = JSON.parse(localStorage.getItem(key) || "[]") as TodoList[];

        for (const list of lists) {
          if (list.code.startsWith("__PRIVATE__")) continue;
          if (list.code === joinCode) {
            if (list.admin === currentUser || list.members.includes(currentUser)) {
              alert("You are already added in this list");
              return;
            }

            const updatedUserLists = [...todoLists, {
              ...list,
              members: [],
            }];
            setTodoLists(updatedUserLists);
            localStorage.setItem(`todoLists-${currentUser}`, JSON.stringify(updatedUserLists));

            list.members.push(currentUser);
            localStorage.setItem(key, JSON.stringify(lists));

            alert("List added");
            joined = true;
            break;
          }
        }

        if (joined) break;
      }

      if (!joined) {
        alert("Invalid code");
      }
    } else if (newListName) {
      const newList: TodoList = {
        name: newListName,
        code: generateCode(),
        admin: currentUser,
        members: [],
      };
      const updated = [...todoLists, newList];
      setTodoLists(updated);
      localStorage.setItem(`todoLists-${currentUser}`, JSON.stringify(updated));

      
    }

    // Reset state
    setNewListName("");
    setJoinCode("");
    setShowListModal(false);
  };

  const goToProfile = () => {
    alert("Aici va fi pagina de profil în viitor.");
  };

  const goToList = (code: string) => {
  navigate(`/lists/${encodeURIComponent(code)}`);
};

const handleRename = (list: TodoList) => {
  const newName = prompt("Enter new list name:", list.name);
  if (!newName || newName.trim() === "") return;

  const updatedName = newName.trim();

  // Update pentru toate conturile care au această listă
  const allKeys = Object.keys(localStorage).filter(k => k.startsWith("todoLists-"));

  for (const key of allKeys) {
    const lists = JSON.parse(localStorage.getItem(key) || "[]") as TodoList[];

    const updatedLists = lists.map(l =>
      l.code === list.code ? { ...l, name: updatedName } : l
    );

    localStorage.setItem(key, JSON.stringify(updatedLists));

    // Dacă e contul curent, actualizează și state-ul
    if (key === `todoLists-${currentUser}`) {
      setTodoLists(updatedLists);
    }
  }

  setOpenMenuIndex(null);
};

const handleDelete = (list: TodoList) => {
  if (!window.confirm("Are you sure you want to delete this list?")) return;

  if (list.admin === currentUser) {
    // Admin: șterge lista de la toți userii
    const allKeys = Object.keys(localStorage).filter(k => k.startsWith("todoLists-"));

    for (const key of allKeys) {
      const lists = JSON.parse(localStorage.getItem(key) || "[]") as TodoList[];
      const filtered = lists.filter(l => l.code !== list.code);
      localStorage.setItem(key, JSON.stringify(filtered));
    }

    // Actualizează UI-ul local
    const updated = todoLists.filter(l => l.code !== list.code);
    setTodoLists(updated);

  } else {
  // Member: scoate lista din contul propriu
  const updated = todoLists.filter(l => l.code !== list.code);
  setTodoLists(updated);
  localStorage.setItem(`todoLists-${currentUser}`, JSON.stringify(updated));

  // Șterge userul și din lista originală (din lista adminului)
  const allKeys = Object.keys(localStorage).filter(k => k.startsWith("todoLists-"));
  for (const key of allKeys) {
    const lists = JSON.parse(localStorage.getItem(key) || "[]") as TodoList[];
    const listIndex = lists.findIndex(l => l.code === list.code);

    if (listIndex !== -1) {
      const targetList = lists[listIndex];
      targetList.members = targetList.members.filter(m => m !== currentUser);
      localStorage.setItem(key, JSON.stringify(lists));
      break;
    }
  }
}

  setOpenMenuIndex(null);
};

const [selectedListForMembers, setSelectedListForMembers] = useState<TodoList | null>(null);
const [showMembersModal, setShowMembersModal] = useState(false);

const handleViewMembers = (list: TodoList) => {
  setSelectedListForMembers(list);
  setShowMembersModal(true);
  setOpenMenuIndex(null);
};

const handleImpersonate = (member: string, listCode: string) => {
  navigate(`/lists/${encodeURIComponent(listCode)}?as=${member}`);
};

  return (
    <div className="dashboard">
      <img src={logo} alt="Logo" className="corner-logo" />
      <header className="dashboard-header">
        
      </header>

      <div className="dashboard-body">
        <div className="todo-lists-container">
          {todoLists.map((list, index) => (
  <div
    key={index}
    className="todo-list-box"
    style={{ cursor: "pointer", position: "relative" }}
    onClick={() => goToList(list.code)}
  >
    {list.name !== "My list" && (
      <>
        <button
          className="menu-button"
          onClick={(e) => {
            e.stopPropagation();
            setOpenMenuIndex(openMenuIndex === index ? null : index);
          }}
        >
          ⋮
        </button>

        {openMenuIndex === index && (
  <div
    className="menu-dropdown"
    ref={menuRef}
    onClick={(e) => e.stopPropagation()}
  >
    {list.admin === currentUser && (
    <button onClick={() => handleRename(list)}>Rename</button>
    )}
    <button onClick={() => handleDelete(list)}>Delete</button>
    {list.admin === currentUser && (
      <button onClick={() => handleViewMembers(list)}>View members</button>
    )}
  </div>
)}
      </>
    )}

    <h3>{list.name}</h3>
    <p>{list.admin === currentUser ? "(Admin)" : "(Member)"}</p>
  </div>
))}
          <button className="add-list-button" onClick={() => setShowListModal(true)}>
            ＋ New list
          </button>
        </div>
      </div>

      {/* Modal custom pentru creare / join */}
      {showListModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Create or Join a List</h3>

            <label>Join by code</label>
            <input
              type="text"
              placeholder=""
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
            />

            <label>List name:</label>
            <input
              type="text"
              placeholder=""
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
            />

            <div className="modal-buttons">
              <button onClick={() => setShowListModal(false)}>Cancel</button>
              <button onClick={handleCreateOrJoin}>Add</button>
            </div>
          </div>
        </div>
      )}
      {showMembersModal && selectedListForMembers && (
  <div className="modal-backdrop" onClick={() => setShowMembersModal(false)}>
    <div onClick={(e) => e.stopPropagation()}>
      <div className="members-dropdown">
        <h3>Members of {selectedListForMembers.name}</h3>
        <ul className="members-list">
          {selectedListForMembers.members.length === 0 ? (
            <li><em>No members yet</em></li>
          ) : (
            selectedListForMembers.members.map((member, idx) => (
              <li key={idx}>
                <button onClick={() => handleImpersonate(member, selectedListForMembers.code)}>
                  {member}
                </button>
              </li>
            ))
          )}
        </ul>
        <button className="close-members-btn" onClick={() => setShowMembersModal(false)}>
          Close
        </button>
      </div>
    </div>
  </div>

)}
<div className="profile-container">
  <div className="profile-pic"><img src={profilePic} alt="Profile" className="profile-pic" /></div>
  <div className="profile-name">{currentUser}</div>
</div>
<button
  className="logout-button"
  onClick={() => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("currentUser");
      navigate("/login");
    }
  }}
>
  Logout
</button>
    </div>
  );
}

export default Dashboard;



//