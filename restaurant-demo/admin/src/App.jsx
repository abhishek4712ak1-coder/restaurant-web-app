
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  Check,
  ChefHat,
  ChevronDown,
  CircleAlert,
  Clock,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import {
  apiRequest,
  clearToken,
  getToken,
  saveToken,
} from "./api.js";

import "./index.css";

const reservationStatuses = [
  "Pending",
  "Confirmed",
  "Cancelled",
  "Completed",
];

const contactStatuses = ["New", "Read", "Replied"];

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status?.toLowerCase() || "new"}`}>
      <span className="status-dot" />
      {status || "New"}
    </span>
  );
}

function LoadingState() {
  return (
    <div className="loading-state">
      <RefreshCw className="spin" size={24} />
      <p>Loading your dashboard...</p>
    </div>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest("/admin/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });

      saveToken(result.token);
      onLogin(result.admin);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-screen">
      <div className="login-decoration login-decoration-one" />
      <div className="login-decoration login-decoration-two" />

      <section className="login-card">
        <div className="login-brand-icon">
          <ChefHat size={29} />
        </div>

        <p className="login-eyebrow">RESTAURANT MANAGEMENT</p>
        <h1>Welcome back.</h1>

        <p className="login-description">
          Sign in to manage reservations and customer enquiries.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="username">Admin username</label>
          <input
            id="username"
            name="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            placeholder="Enter username"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            placeholder="Enter password"
            required
          />

          {error && (
            <div className="alert alert-error" role="alert">
              <CircleAlert size={17} />
              {error}
            </div>
          )}

          <button className="primary-button login-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign in to dashboard"}
          </button>
        </form>

        <p className="login-footer">
          <ShieldCheck size={15} /> Protected administrator access
        </p>
      </section>
    </main>
  );
}

function Sidebar({ active, onNavigate, onLogout, mobileOpen, closeMobile }) {
  const navigation = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "reservations", label: "Reservations", icon: CalendarDays },
    { id: "contacts", label: "Messages", icon: Mail },
  ];

  return (
    <>
      {mobileOpen && (
        <button
          className="sidebar-backdrop"
          onClick={closeMobile}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ChefHat size={24} />
          </div>

          <div>
            <strong>Ember & Olive</strong>
            <span>ADMIN CONSOLE</span>
          </div>

          <button
            className="mobile-close"
            onClick={closeMobile}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`sidebar-link ${
                  active === item.id ? "sidebar-link-active" : ""
                }`}
                onClick={() => {
                  onNavigate(item.id);
                  closeMobile();
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-online">
            <span className="online-indicator" />
            Admin workspace
          </div>

          <button className="logout-button" onClick={onLogout}>
            <LogOut size={18} />
            Sign out
          </button>

          <div className="sidebar-version">EMBER & OLIVE · DEMO</div>
        </div>
      </aside>
    </>
  );
}

function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div>
        <p className="page-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
      </div>

      {action}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">
          <Icon size={21} />
        </div>
      </div>

      <strong className="stat-value">{value ?? "—"}</strong>
      <p className="stat-description">{description}</p>
    </article>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <CalendarDays size={25} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function Dashboard({ stats, reservations, contacts, navigate }) {
  const recentReservations = reservations.slice(0, 5);
  const recentContacts = contacts.slice(0, 4);

  return (
    <>
      <PageHeader
        eyebrow="YOUR WORKSPACE"
        title="Overview"
        description="A quick look at your restaurant's reservation requests and customer enquiries."
      />

      <section className="stats-grid">
        <StatCard
          label="Total reservations"
          value={stats?.totalReservations ?? 0}
          icon={CalendarDays}
          description="All recorded requests"
        />

        <StatCard
          label="Awaiting review"
          value={stats?.pendingReservations ?? 0}
          icon={Clock}
          description="Reservation requests pending"
        />

        <StatCard
          label="Customer messages"
          value={stats?.totalContacts ?? 0}
          icon={Users}
          description="All submitted enquiries"
        />

        <StatCard
          label="New messages"
          value={stats?.newContacts ?? 0}
          icon={Mail}
          description="Messages not yet reviewed"
        />
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Recent reservations</h2>
            <p>Your latest reservation requests</p>
          </div>

          <button
            className="text-button"
            onClick={() => navigate("reservations")}
          >
            View all
          </button>
        </div>

        {recentReservations.length === 0 ? (
          <EmptyState
            title="No reservations yet"
            description="Reservation requests submitted on the public website will appear here."
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Visit date</th>
                  <th>Guests</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentReservations.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="person-cell">
                        <strong>{item.name}</strong>
                        <span>{item.email}</span>
                      </div>
                    </td>
                    <td>{formatDate(item.date)}</td>
                    <td>{item.guests}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Latest messages</h2>
            <p>Recent enquiries from your customers</p>
          </div>

          <button
            className="text-button"
            onClick={() => navigate("contacts")}
          >
            View all
          </button>
        </div>

        {recentContacts.length === 0 ? (
          <EmptyState
            title="No customer messages"
            description="Contact form submissions will appear here."
          />
        ) : (
          <div className="message-list">
            {recentContacts.map((item) => (
              <article className="message-preview" key={item._id}>
                <div className="message-avatar">
                  {(item.name || "?").charAt(0).toUpperCase()}
                </div>

                <div className="message-preview-body">
                  <strong>{item.name}</strong>
                  <p>{item.subject || "General enquiry"}</p>
                  <span>{item.email}</span>
                </div>

                <StatusBadge status={item.status} />
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function Reservations({ reservations, onUpdate, busyId }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filtered = reservations.filter((item) => {
    const query = search.toLowerCase();

    const matchesSearch = [
      item.name,
      item.email,
      item.phone,
      item.date,
    ].some((value) => String(value || "").toLowerCase().includes(query));

    return (
      matchesSearch && (filter === "All" || item.status === filter)
    );
  });

  return (
    <>
      <PageHeader
        eyebrow="BOOKING MANAGEMENT"
        title="Reservations"
        description="Review reservation requests and update their status."
      />

      <section className="panel">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search guest, email, phone..."
              aria-label="Search reservations"
            />
          </div>

          <div className="filter-box">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter reservations by status"
            >
              <option>All</option>
              {reservationStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching reservations"
            description="Try another search or change the status filter."
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Guest details</th>
                  <th>Requested date</th>
                  <th>Time</th>
                  <th>Guests</th>
                  <th>Occasion</th>
                  <th>Status</th>
                  <th>Update status</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="person-cell">
                        <strong>{item.name}</strong>
                        <span>{item.email}</span>
                        <span>{item.phone}</span>
                      </div>
                    </td>

                    <td>{formatDate(item.date)}</td>
                    <td>{item.time}</td>
                    <td>{item.guests}</td>
                    <td>{item.occasion || "Regular dining"}</td>

                    <td>
                      <StatusBadge status={item.status} />
                    </td>

                    <td>
                      <select
                        className="status-select"
                        value={item.status}
                        disabled={busyId === item._id}
                        onChange={(event) =>
                          onUpdate(item._id, event.target.value)
                        }
                        aria-label={`Update status for ${item.name}`}
                      >
                        {reservationStatuses.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Contacts({ contacts, onUpdate, busyId }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [expandedId, setExpandedId] = useState(null);

  const filtered = contacts.filter((item) => {
    const query = search.toLowerCase();

    const matchesSearch = [
      item.name,
      item.email,
      item.subject,
      item.message,
    ].some((value) => String(value || "").toLowerCase().includes(query));

    return matchesSearch && (filter === "All" || item.status === filter);
  });

  return (
    <>
      <PageHeader
        eyebrow="CUSTOMER COMMUNICATION"
        title="Messages"
        description="Read customer enquiries and track follow-up status."
      />

      <section className="panel">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search messages..."
              aria-label="Search messages"
            />
          </div>

          <div className="filter-box">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter messages by status"
            >
              <option>All</option>
              {contactStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching messages"
            description="New customer enquiries will be listed here."
          />
        ) : (
          <div className="contact-list">
            {filtered.map((item) => (
              <article className="contact-card" key={item._id}>
                <div className="contact-card-top">
                  <div className="contact-person">
                    <div className="message-avatar">
                      {(item.name || "?").charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.email}</p>
                      {item.phone && <p>{item.phone}</p>}
                    </div>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                <div className="contact-card-body">
                  <strong>{item.subject || "General enquiry"}</strong>

                  <p className={expandedId === item._id ? "" : "message-clamp"}>
                    {item.message}
                  </p>

                  <button
                    className="text-button"
                    onClick={() =>
                      setExpandedId((current) =>
                        current === item._id ? null : item._id
                      )
                    }
                  >
                    {expandedId === item._id ? "Show less" : "Read message"}
                  </button>
                </div>

                <div className="contact-card-bottom">
                  <span className="message-date">
                    Received {formatDate(item.createdAt)}
                  </span>

                  <select
                    className="status-select"
                    value={item.status}
                    disabled={busyId === item._id}
                    onChange={(event) =>
                      onUpdate(item._id, event.target.value)
                    }
                    aria-label={`Update message status for ${item.name}`}
                  >
                    {contactStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const logout = useCallback(() => {
    clearToken();
    setAdmin(null);
    setStats(null);
    setReservations([]);
    setContacts([]);
    setActivePage("dashboard");
    setError("");
    setNotice("");
    setLoading(false);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [dashboard, reservationResult, contactResult] = await Promise.all([
        apiRequest("/admin/dashboard"),
        apiRequest("/admin/reservations?limit=100"),
        apiRequest("/admin/contacts?limit=100"),
      ]);

      setStats(dashboard.stats);
      setReservations(reservationResult.reservations || []);
      setContacts(contactResult.contacts || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      setAdmin(null);
      setError("Your session expired. Please sign in again.");
    };

    window.addEventListener("admin-session-expired", handleExpired);

    async function restoreSession() {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const result = await apiRequest("/admin/me");
        setAdmin(result.admin);
      } catch {
        clearToken();
        setLoading(false);
      }
    }

    restoreSession();

    return () => {
      window.removeEventListener("admin-session-expired", handleExpired);
    };
  }, []);

  useEffect(() => {
    if (admin) loadData();
  }, [admin, loadData]);

  async function updateReservation(id, status) {
    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(`/admin/reservations/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setReservations((items) =>
        items.map((item) => (item._id === id ? result.reservation : item))
      );

      setNotice("Reservation status updated.");
      await refreshStats();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function updateContact(id, status) {
    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(`/admin/contacts/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setContacts((items) =>
        items.map((item) => (item._id === id ? result.contact : item))
      );

      setNotice("Message status updated.");
      await refreshStats();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function refreshStats() {
    try {
      const result = await apiRequest("/admin/dashboard");
      setStats(result.stats);
    } catch {
      // The main data request displays errors when loading fails.
    }
  }

  function navigate(page) {
    setActivePage(page);
    setError("");
    setNotice("");
  }

  if (loading && !admin && getToken()) {
    return <LoadingState />;
  }

  if (!admin) {
    return (
      <Login
        onLogin={(account) => {
          setAdmin(account);
          setError("");
        }}
      />
    );
  }

  return (
    <div className="admin-app">
      <Sidebar
        active={activePage}
        onNavigate={navigate}
        onLogout={logout}
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
      />

      <main className="admin-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              Workspace <span>/</span>{" "}
              {activePage === "dashboard"
                ? "Overview"
                : activePage === "reservations"
                  ? "Reservations"
                  : "Messages"}
            </div>
          </div>

          <div className="topbar-right">
            <span className="connection-indicator">
              <span />
              Admin session
            </span>

            <div className="admin-avatar">
              {(admin.username || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          {(error || notice) && (
            <div
              className={`alert ${
                error ? "alert-error" : "alert-success"
              }`}
              role="status"
            >
              {error ? (
                <CircleAlert size={18} />
              ) : (
                <Check size={18} />
              )}

              <span>{error || notice}</span>

              <button
                className="alert-close"
                onClick={() => {
                  setError("");
                  setNotice("");
                }}
                aria-label="Dismiss notification"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="page-toolbar">
            <div className="welcome-label">
              <Activity size={16} />
              Signed in as {admin.username}
            </div>

            <button
              className="secondary-button"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw className={loading ? "spin" : ""} size={16} />
              Refresh data
            </button>
          </div>

          {loading ? (
            <LoadingState />
          ) : (
            <>
              {activePage === "dashboard" && (
                <Dashboard
                  stats={stats}
                  reservations={reservations}
                  contacts={contacts}
                  navigate={navigate}
                />
              )}

              {activePage === "reservations" && (
                <Reservations
                  reservations={reservations}
                  onUpdate={updateReservation}
                  busyId={busyId}
                />
              )}

              {activePage === "contacts" && (
                <Contacts
                  contacts={contacts}
                  onUpdate={updateContact}
                  busyId={busyId}
                />
              )}
            </>
          )}

          <footer className="admin-footer">
            <span>Ember & Olive Management</span>
            <span>
              <ShieldCheck size={14} /> Private admin workspace
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}