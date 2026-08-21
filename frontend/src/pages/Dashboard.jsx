import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5001";

const emptyForm = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
};

function Dashboard() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [page, setPage] = useState(1);
  const limit = 10;

  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const token = localStorage.getItem("token");

  // =========================================================
  // AUTH CHECK
  // =========================================================

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  // =========================================================
  // CLEAR SUCCESS MESSAGE
  // =========================================================

  useEffect(() => {
    if (!success) {
      return;
    }

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [success]);

  // =========================================================
  // LOAD TASKS
  // =========================================================

  const loadTasks = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (statusFilter) {
        params.append("status", statusFilter);
      }

      if (priorityFilter) {
        params.append("priority", priorityFilter);
      }

      if (search.trim()) {
        params.append("search", search.trim());
      }

      params.append("page", page);
      params.append("limit", limit);
      params.append("sortBy", sortBy);
      params.append("sortOrder", sortOrder);

      const response = await fetch(
        `${API_URL}/tasks?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      // =====================================================
      // TOKEN EXPIRED
      // =====================================================

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      // =====================================================
      // API ERROR
      // =====================================================

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Failed to load tasks."
        );
      }

      // =====================================================
      // TASK DATA
      // =====================================================

      setTasks(
        Array.isArray(data.tasks)
          ? data.tasks
          : []
      );

      setTotalTasks(
        Number(data.pagination?.total || 0)
      );

      setTotalPages(
        Math.max(
          Number(data.pagination?.totalPages || 1),
          1
        )
      );
    } catch (err) {
      console.error("Load tasks error:", err);

      setError(
        err.message ||
          "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }, [
    token,
    navigate,
    search,
    statusFilter,
    priorityFilter,
    page,
    sortBy,
    sortOrder,
  ]);

  // =========================================================
  // LOAD WHEN FILTERS CHANGE
  // =========================================================

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // =========================================================
  // SEARCH
  // =========================================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // =========================================================
  // CREATE / UPDATE TASK
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const title = form.title.trim();
    const description = form.description.trim();

    // =====================================================
    // VALIDATION
    // =====================================================

    if (!title) {
      setError("Task title is required.");
      return;
    }

    if (title.length < 3) {
      setError(
        "Task title must contain at least 3 characters."
      );
      return;
    }

    if (!description) {
      setError("Task description is required.");
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingId);

      const url = isEditing
        ? `${API_URL}/tasks/${editingId}`
        : `${API_URL}/tasks`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          title,
          description,

          // IMPORTANT:
          // Backend expects:
          // pending | in-progress | completed
          status: form.status,

          // Backend expects:
          // low | medium | high
          priority: form.priority,
        }),
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      // =====================================================
      // TOKEN EXPIRED
      // =====================================================

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      // =====================================================
      // API ERROR
      // =====================================================

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message ||
                (isEditing
                  ? "Failed to update task."
                  : "Failed to create task.")
        );
      }

      // =====================================================
      // RESET FORM
      // =====================================================

      setForm(emptyForm);
      setEditingId(null);

      setSuccess(
        isEditing
          ? "Task updated successfully."
          : "Task created successfully."
      );

      // =====================================================
      // RELOAD TASKS
      // =====================================================

      await loadTasks();
    } catch (err) {
      console.error("Save task error:", err);

      setError(
        err.message ||
          "Something went wrong while saving the task."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // EDIT TASK
  // =========================================================

  const handleEdit = (task) => {
    setEditingId(task._id);

    setForm({
      title: task.title || "",
      description: task.description || "",

      // IMPORTANT:
      // Backend uses pending, not todo.
      status: task.status || "pending",

      priority: task.priority || "medium",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================================================
  // CANCEL EDIT
  // =========================================================

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  };

  // =========================================================
  // DELETE TASK
  // =========================================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/tasks/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      // =====================================================
      // TOKEN EXPIRED
      // =====================================================

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      // =====================================================
      // API ERROR
      // =====================================================

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message ||
                "Failed to delete task."
        );
      }

      setSuccess("Task deleted successfully.");

      // =====================================================
      // PAGINATION
      // =====================================================

      if (tasks.length === 1 && page > 1) {
        setPage((previous) =>
          Math.max(previous - 1, 1)
        );
      } else {
        await loadTasks();
      }
    } catch (err) {
      console.error("Delete task error:", err);

      setError(
        err.message ||
          "Failed to delete task."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // =========================================================
  // RESET FILTERS
  // =========================================================

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);

    setError("");
    setSuccess("");
  };

  // =========================================================
  // STATISTICS
  // =========================================================

  /*
    Backend statuses:

    pending
    in-progress
    completed

    The counters below use the current page of tasks
    for status statistics because the backend is paginated.
  */

  const statistics = useMemo(() => {
    return {
      total: totalTasks,

      pending: tasks.filter(
        (task) => task.status === "pending"
      ).length,

      inProgress: tasks.filter(
        (task) =>
          task.status === "in-progress" ||
          task.status === "in_progress"
      ).length,

      completed: tasks.filter(
        (task) => task.status === "completed"
      ).length,
    };
  }, [tasks, totalTasks]);

  // =========================================================
  // STATUS LABEL
  // =========================================================

  const getStatusLabel = (status) => {
    if (status === "pending") {
      return "Pending";
    }

    if (
      status === "in-progress" ||
      status === "in_progress"
    ) {
      return "In Progress";
    }

    if (status === "completed") {
      return "Completed";
    }

    return status || "Unknown";
  };

  // =========================================================
  // PRIORITY LABEL
  // =========================================================

  const getPriorityLabel = (priority) => {
    if (!priority) {
      return "Medium";
    }

    return (
      priority.charAt(0).toUpperCase() +
      priority.slice(1)
    );
  };

  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div style={styles.page}>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <header style={styles.header}>

        <div>
          <h1 style={styles.headerTitle}>
            Task Manager
          </h1>

          <p style={styles.headerSubtitle}>
            Manage your tasks efficiently
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          style={styles.logoutButton}
        >
          Logout
        </button>

      </header>

      <main style={styles.container}>

        {/* ===================================================
            MESSAGES
        ==================================================== */}

        {error && (
          <div style={styles.errorBox}>

            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              style={styles.messageClose}
            >
              ×
            </button>

          </div>
        )}

        {success && (
          <div style={styles.successBox}>

            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              style={styles.messageClose}
            >
              ×
            </button>

          </div>
        )}

        {/* ===================================================
            STATISTICS
        ==================================================== */}

        <section style={styles.statsGrid}>

          {/* TOTAL */}

          <div style={styles.statCard}>

            <span style={styles.statNumber}>
              {statistics.total}
            </span>

            <span style={styles.statLabel}>
              Total Tasks
            </span>

          </div>

          {/* PENDING */}

          <div style={styles.statCard}>

            <span style={styles.statNumber}>
              {statistics.pending}
            </span>

            <span style={styles.statLabel}>
              Pending
            </span>

          </div>

          {/* IN PROGRESS */}

          <div style={styles.statCard}>

            <span style={styles.statNumber}>
              {statistics.inProgress}
            </span>

            <span style={styles.statLabel}>
              In Progress
            </span>

          </div>

          {/* COMPLETED */}

          <div style={styles.statCard}>

            <span style={styles.statNumber}>
              {statistics.completed}
            </span>

            <span style={styles.statLabel}>
              Completed
            </span>

          </div>

        </section>

        {/* ===================================================
            CREATE / EDIT TASK
        ==================================================== */}

        <section style={styles.card}>

          <div style={styles.sectionHeader}>

            <h2 style={styles.sectionTitle}>
              {editingId
                ? "Edit Task"
                : "Create New Task"}
            </h2>

            {editingId && (
              <span style={styles.editingLabel}>
                Editing task
              </span>
            )}

          </div>

          <form onSubmit={handleSubmit}>

            <div style={styles.formGrid}>

              {/* TITLE */}

              <div style={styles.field}>

                <label style={styles.label}>
                  Task Title
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter task title"
                  style={styles.input}
                  maxLength={100}
                />

              </div>

              {/* DESCRIPTION */}

              <div style={styles.field}>

                <label style={styles.label}>
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter task description"
                  rows={3}
                  style={styles.textarea}
                  maxLength={500}
                />

              </div>

              {/* STATUS */}

              <div style={styles.field}>

                <label style={styles.label}>
                  Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  style={styles.input}
                >

                  {/* IMPORTANT:
                      Backend expects "pending"
                  */}

                  <option value="pending">
                    Pending
                  </option>

                  <option value="in-progress">
                    In Progress
                  </option>

                  <option value="completed">
                    Completed
                  </option>

                </select>

              </div>

              {/* PRIORITY */}

              <div style={styles.field}>

                <label style={styles.label}>
                  Priority
                </label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  style={styles.input}
                >

                  <option value="low">
                    Low
                  </option>

                  <option value="medium">
                    Medium
                  </option>

                  <option value="high">
                    High
                  </option>

                </select>

              </div>

            </div>

            {/* FORM BUTTONS */}

            <div style={styles.formButtons}>

              <button
                type="submit"
                disabled={saving}
                style={{
                  ...styles.primaryButton,

                  ...(saving
                    ? styles.disabledButton
                    : {}),
                }}
              >

                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Task"
                  : "Create Task"}

              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={saving}
                  style={styles.secondaryButton}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* ===================================================
            SEARCH & FILTER
        ==================================================== */}

        <section style={styles.card}>

          <div style={styles.sectionHeader}>

            <h2 style={styles.sectionTitle}>
              Search & Filter
            </h2>

            <span style={styles.filterInfo}>
              {totalTasks} task(s)
            </span>

          </div>

          <div style={styles.filterGrid}>

            {/* SEARCH */}

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search tasks..."
              style={styles.input}
            />

            {/* STATUS FILTER */}

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              style={styles.input}
            >

              <option value="">
                All Statuses
              </option>

              <option value="pending">
                Pending
              </option>

              <option value="in-progress">
                In Progress
              </option>

              <option value="completed">
                Completed
              </option>

            </select>

            {/* PRIORITY FILTER */}

            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
              style={styles.input}
            >

              <option value="">
                All Priorities
              </option>

              <option value="low">
                Low
              </option>

              <option value="medium">
                Medium
              </option>

              <option value="high">
                High
              </option>

            </select>

            {/* SORT FIELD */}

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              style={styles.input}
            >

              <option value="createdAt">
                Created Date
              </option>

              <option value="title">
                Title
              </option>

              <option value="priority">
                Priority
              </option>

              <option value="status">
                Status
              </option>

            </select>

            {/* SORT ORDER */}

            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
              style={styles.input}
            >

              <option value="desc">
                Descending
              </option>

              <option value="asc">
                Ascending
              </option>

            </select>

            {/* RESET */}

            <button
              type="button"
              onClick={resetFilters}
              style={styles.secondaryButton}
            >
              Reset
            </button>

          </div>

        </section>

        {/* ===================================================
            TASK LIST
        ==================================================== */}

        <section style={styles.card}>

          <div style={styles.listHeader}>

            <h2 style={styles.sectionTitle}>
              My Tasks
            </h2>

            <span style={styles.taskCount}>
              {totalTasks} task(s)
            </span>

          </div>

          {/* =================================================
              LOADING
          ================================================== */}

          {loading ? (

            <div style={styles.empty}>

              <div style={styles.spinner}></div>

              <p>
                Loading tasks...
              </p>

            </div>

          ) : tasks.length === 0 ? (

            /* =================================================
                NO TASKS
            ================================================== */

            <div style={styles.empty}>

              <div style={styles.emptyIcon}>
                ✓
              </div>

              <h3 style={styles.emptyTitle}>
                No tasks found
              </h3>

              <p style={styles.emptyText}>

                {search ||
                statusFilter ||
                priorityFilter
                  ? "Try changing your search or filters."
                  : "Create your first task above."}

              </p>

            </div>

          ) : (

            /* =================================================
                TASKS
            ================================================== */

            <div style={styles.taskList}>

              {tasks.map((task) => (

                <div
                  key={task._id}
                  style={styles.taskCard}
                >

                  <div style={styles.taskContent}>

                    {/* TITLE + PRIORITY */}

                    <div style={styles.taskTop}>

                      <h3 style={styles.taskTitle}>
                        {task.title}
                      </h3>

                      <span
                        style={{
                          ...styles.priorityBadge,

                          ...(task.priority === "high"
                            ? styles.high
                            : task.priority === "medium"
                            ? styles.medium
                            : styles.low),
                        }}
                      >
                        {getPriorityLabel(
                          task.priority
                        )}
                      </span>

                    </div>

                    {/* DESCRIPTION */}

                    <p style={styles.description}>
                      {task.description ||
                        "No description provided."}
                    </p>

                    {/* META */}

                    <div style={styles.taskMeta}>

                      {/* STATUS */}

                      <span
                        style={{
                          ...styles.statusBadge,

                          ...(task.status ===
                          "completed"
                            ? styles.completed
                            : task.status ===
                                "in-progress" ||
                              task.status ===
                                "in_progress"
                            ? styles.progress
                            : styles.pending),
                        }}
                      >
                        {getStatusLabel(
                          task.status
                        )}
                      </span>

                      {/* CREATED DATE */}

                      <span>
                        Created:{" "}
                        {formatDate(
                          task.createdAt
                        )}
                      </span>

                      {/* UPDATED DATE */}

                      {task.updatedAt &&
                        task.updatedAt !==
                          task.createdAt && (
                          <span>
                            Updated:{" "}
                            {formatDate(
                              task.updatedAt
                            )}
                          </span>
                        )}

                    </div>

                  </div>

                  {/* =================================================
                      ACTION BUTTONS
                  ================================================== */}

                  <div style={styles.actions}>

                    {/* EDIT */}

                    <button
                      type="button"
                      onClick={() =>
                        handleEdit(task)
                      }
                      disabled={
                        deletingId === task._id
                      }
                      style={styles.editButton}
                    >
                      Edit
                    </button>

                    {/* DELETE */}

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(task._id)
                      }
                      disabled={
                        deletingId === task._id
                      }
                      style={{
                        ...styles.deleteButton,

                        ...(deletingId === task._id
                          ? styles.disabledButton
                          : {}),
                      }}
                    >

                      {deletingId === task._id
                        ? "Deleting..."
                        : "Delete"}

                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}

          {/* =================================================
              PAGINATION
          ================================================== */}

          {!loading && totalPages > 1 && (

            <div style={styles.pagination}>

              {/* PREVIOUS */}

              <button
                type="button"
                disabled={page <= 1}
                onClick={() =>
                  setPage((previous) =>
                    Math.max(
                      previous - 1,
                      1
                    )
                  )
                }
                style={{
                  ...styles.pageButton,

                  ...(page <= 1
                    ? styles.disabledButton
                    : {}),
                }}
              >
                ← Previous
              </button>

              {/* PAGE INFO */}

              <div style={styles.pageInfo}>
                Page <strong>{page}</strong> of{" "}
                <strong>{totalPages}</strong>
              </div>

              {/* NEXT */}

              <button
                type="button"
                disabled={
                  page >= totalPages
                }
                onClick={() =>
                  setPage((previous) =>
                    Math.min(
                      previous + 1,
                      totalPages
                    )
                  )
                }
                style={{
                  ...styles.pageButton,

                  ...(page >= totalPages
                    ? styles.disabledButton
                    : {}),
                }}
              >
                Next →
              </button>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f6fa",
    fontFamily: "Arial, sans-serif",
    color: "#111827",
  },

  header: {
    background: "#2563eb",
    color: "white",
    padding: "20px 40px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },

  headerTitle: {
    margin: 0,
    fontSize: "28px",
  },

  headerSubtitle: {
    margin: "5px 0 0",
    opacity: 0.9,
  },

  logoutButton: {
    padding: "10px 20px",
    border: "1px solid white",
    borderRadius: "8px",
    background: "transparent",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "30px 20px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "25px",
  },

  statCard: {
    background: "white",
    borderRadius: "12px",
    padding: "25px",
    boxShadow:
      "0 4px 15px rgba(0,0,0,0.06)",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  statNumber: {
    fontSize: "32px",
    fontWeight: "700",
  },

  statLabel: {
    color: "#6b7280",
  },

  card: {
    background: "white",
    borderRadius: "12px",
    padding: "25px",
    marginBottom: "25px",
    boxShadow:
      "0 4px 15px rgba(0,0,0,0.06)",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "20px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "22px",
  },

  editingLabel: {
    color: "#2563eb",
    fontSize: "14px",
    fontWeight: "600",
  },

  filterInfo: {
    color: "#6b7280",
    fontSize: "14px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "18px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  label: {
    fontWeight: "600",
    color: "#374151",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "15px",
    background: "white",
    outline: "none",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "15px",
    resize: "vertical",
    fontFamily: "Arial, sans-serif",
    outline: "none",
  },

  formButtons: {
    display: "flex",
    gap: "10px",
    marginTop: "20px",
  },

  primaryButton: {
    padding: "12px 20px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  secondaryButton: {
    padding: "12px 20px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    background: "white",
    color: "#374151",
    cursor: "pointer",
    fontWeight: "600",
  },

  filterGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "12px",
    alignItems: "center",
  },

  listHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  taskCount: {
    color: "#6b7280",
  },

  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },

  taskCard: {
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "18px",
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
  },

  taskContent: {
    flex: 1,
    minWidth: 0,
  },

  taskTop: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  taskTitle: {
    margin: 0,
    fontSize: "19px",
    wordBreak: "break-word",
  },

  description: {
    color: "#6b7280",
    margin: "10px 0",
    lineHeight: "1.5",
    wordBreak: "break-word",
  },

  taskMeta: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    flexWrap: "wrap",
    fontSize: "13px",
    color: "#6b7280",
  },

  priorityBadge: {
    padding: "4px 9px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },

  high: {
    background: "#fee2e2",
    color: "#dc2626",
  },

  medium: {
    background: "#fef3c7",
    color: "#d97706",
  },

  low: {
    background: "#dcfce7",
    color: "#16a34a",
  },

  statusBadge: {
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },

  // IMPORTANT:
  // "todo" changed to "pending"
  pending: {
    background: "#e5e7eb",
    color: "#374151",
  },

  progress: {
    background: "#dbeafe",
    color: "#2563eb",
  },

  completed: {
    background: "#dcfce7",
    color: "#16a34a",
  },

  actions: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flexShrink: 0,
  },

  editButton: {
    padding: "9px 14px",
    border: "none",
    borderRadius: "7px",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  deleteButton: {
    padding: "9px 14px",
    border: "none",
    borderRadius: "7px",
    background: "#dc2626",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  pagination: {
    marginTop: "25px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "20px",
  },

  pageButton: {
    padding: "9px 15px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    background: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  pageInfo: {
    color: "#374151",
  },

  empty: {
    padding: "50px 20px",
    textAlign: "center",
    color: "#6b7280",
  },

  emptyIcon: {
    width: "45px",
    height: "45px",
    margin: "0 auto 12px",
    borderRadius: "50%",
    background: "#e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    color: "#6b7280",
    fontWeight: "700",
  },

  emptyTitle: {
    margin: "0 0 8px",
    color: "#374151",
  },

  emptyText: {
    margin: 0,
  },

  spinner: {
    width: "28px",
    height: "28px",
    border: "3px solid #e5e7eb",
    borderTop: "3px solid #2563eb",
    borderRadius: "50%",
    margin: "0 auto",
    animation: "spin 1s linear infinite",
  },

  errorBox: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px 15px",
    borderRadius: "8px",
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },

  successBox: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "12px 15px",
    borderRadius: "8px",
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },

  messageClose: {
    border: "none",
    background: "transparent",
    color: "inherit",
    fontSize: "20px",
    cursor: "pointer",
  },

  disabledButton: {
    opacity: 0.6,
    cursor: "not-allowed",
  },
};

export default Dashboard;