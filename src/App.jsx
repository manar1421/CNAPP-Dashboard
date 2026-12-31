import React, { useMemo, useState } from 'react';
import './App.css';
import {
  LayoutDashboard, Cloud, ShieldCheck, Settings as SettingsIcon,
  Search, Plus, X, Menu, AlertTriangle,
  Image as ImageIcon, Activity, BarChart3
} from 'lucide-react';

const starterData = [
  {
    id: 'cspm',
    name: 'CSPM Executive Dashboard',
    widgets: [
      {
        id: 'cloud-accounts',
        name: 'Cloud Accounts',
        value: '2',
        detail: 'Connected (2) · Not Connected (2)',
        status: 'Active',
        kind: 'cloud'
      },
      {
        id: 'cloud-risk',
        name: 'Cloud Account Risk Assessment',
        value: '9659',
        detail: 'Failed (1689) · Warning (680) · Not available (36) · Passed (7254)',
        status: 'Active',
        kind: 'risk'
      }
    ]
  },
  {
    id: 'cwpp',
    name: 'CWPP Dashboard',
    widgets: [
      {
        id: 'namespace-alerts',
        name: 'Top 5 Namespace Specific Alerts',
        value: 'No Graph data available',
        status: 'Active',
        kind: 'empty'
      },
      {
        id: 'workload-alerts',
        name: 'Workload Alerts',
        value: 'No Graph data available',
        status: 'Active',
        kind: 'empty'
      }
    ]
  },
  {
    id: 'registry',
    name: 'Registry Scan',
    widgets: [
      {
        id: 'image-risk',
        name: 'Image Risk Assessment',
        value: '1470',
        detail: 'Total Vulnerabilities · Critical (0) · High (950) · Medium (520)',
        status: 'Active',
        kind: 'riskbar'
      },
      {
        id: 'image-issues',
        name: 'Image Security Issues',
        value: '2',
        detail: 'Total Images · Critical (2) · High (2)',
        status: 'Active',
        kind: 'imagebar'
      }
    ]
  },
  {
    id: 'ticket',
    name: 'Ticket',
    widgets: []
  }
];

const widgetTabs = [
  { id: 'cspm', label: 'CSPM Executive Dashboard' },
  { id: 'cwpp', label: 'CWPP Dashboard' },
  { id: 'registry', label: 'Registry Scan' },
  { id: 'ticket', label: 'Ticket' }
];

const navItems = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'cloud', label: 'Cloud Accounts', Icon: Cloud },
  { id: 'security', label: 'Security', Icon: ShieldCheck },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon }
];

// Load dashboard categories
function loadCategories() {
  try {
    const saved = localStorage.getItem('cnapp-dashboard-data');

    if (!saved) return starterData;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return starterData;

    return starterData.map(defaultCategory => {
      const existing = parsed.find(
        item => item.id === defaultCategory.id
      );

      return existing
        ? {
            ...defaultCategory,
            ...existing,
            widgets: Array.isArray(existing.widgets)
              ? existing.widgets
              : []
          }
        : defaultCategory;
    });
  } catch {
    return starterData;
  }
}

// Load all widgets, including hidden and custom widgets
function loadWidgetLibrary(activeCategories) {
  const defaultWidgets = starterData.flatMap(category =>
    category.widgets.map(widget => ({
      ...widget,
      categoryId: category.id
    }))
  );

  let savedWidgets = [];

  try {
    const saved = localStorage.getItem('cnapp-dashboard-library');

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        savedWidgets = parsed;
      }
    }
  } catch {
    savedWidgets = [];
  }

  // Merge saved changes with default widgets
  const allWidgets = defaultWidgets.map(defaultWidget => {
    const savedWidget = savedWidgets.find(
      widget => widget.id === defaultWidget.id
    );

    return savedWidget
      ? {
          ...defaultWidget,
          ...savedWidget,
          categoryId: defaultWidget.categoryId
        }
      : defaultWidget;
  });

  // Add custom widgets saved previously
  savedWidgets.forEach(widget => {
    const exists = allWidgets.some(
      item => item.id === widget.id
    );

    if (!exists) {
      allWidgets.push(widget);
    }
  });

  // Include widgets found in dashboard categories
  activeCategories.forEach(category => {
    category.widgets.forEach(widget => {
      const exists = allWidgets.some(
        item => item.id === widget.id
      );

      if (!exists) {
        allWidgets.push({
          ...widget,
          categoryId: category.id
        });
      }
    });
  });

  return allWidgets;
}

export default function App() {
  const [page, setPage] = useState('dashboard');

  const [categories, setCategories] = useState(loadCategories);

  const [widgetLibrary, setWidgetLibrary] = useState(
    () => loadWidgetLibrary(categories)
  );

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('cspm');

  const [form, setForm] = useState({
    name: '',
    value: ''
  });

  // Save visible dashboard widgets
  const saveCategories = next => {
    setCategories(next);

    try {
      localStorage.setItem(
        'cnapp-dashboard-data',
        JSON.stringify(next)
      );
    } catch {
      // Storage may be disabled.
    }
  };

  // Save complete widget library
  const saveLibrary = next => {
    setWidgetLibrary(next);

    try {
      localStorage.setItem(
        'cnapp-dashboard-library',
        JSON.stringify(next)
      );
    } catch {
      // Storage may be disabled.
    }
  };

  // Search widgets
  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return categories;

    return categories
      .map(category => ({
        ...category,
        widgets: category.widgets.filter(widget =>
          `${widget.name} ${widget.value} ${widget.detail || ''} ${category.name}`
            .toLowerCase()
            .includes(term)
        )
      }))
      .filter(category => category.widgets.length > 0);
  }, [categories, search]);

  // Open Add Widget modal
  const openAdd = (categoryId = 'cspm') => {
    setActiveTab(categoryId);
    setForm({ name: '', value: '' });
    setModalOpen(true);
  };

  // Show or hide a widget
  const toggleWidget = (categoryId, widgetId, checked) => {
    const selectedWidget = widgetLibrary.find(
      widget => widget.id === widgetId
    );

    if (!selectedWidget) return;

    const nextCategories = categories.map(category => {
      if (category.id !== categoryId) return category;

      const alreadyAdded = category.widgets.some(
        widget => widget.id === widgetId
      );

      if (checked && !alreadyAdded) {
        return {
          ...category,
          widgets: [
            ...category.widgets,
            {
              ...selectedWidget,
              categoryId: undefined
            }
          ]
        };
      }

      if (!checked) {
        return {
          ...category,
          widgets: category.widgets.filter(
            widget => widget.id !== widgetId
          )
        };
      }

      return category;
    });

    saveCategories(nextCategories);
  };

  // Edit widget name or content
  const updateWidget = (widgetId, field, value) => {
    const nextLibrary = widgetLibrary.map(widget =>
      widget.id === widgetId
        ? { ...widget, [field]: value }
        : widget
    );

    saveLibrary(nextLibrary);

    const nextCategories = categories.map(category => ({
      ...category,
      widgets: category.widgets.map(widget =>
        widget.id === widgetId
          ? { ...widget, [field]: value }
          : widget
      )
    }));

    saveCategories(nextCategories);
  };

  // Add a new widget
  const addWidget = event => {
    event.preventDefault();

    if (!form.name.trim() || !form.value.trim()) return;

    const widget = {
      id: `custom-${Date.now()}`,
      name: form.name.trim(),
      value: form.value.trim(),
      status: 'Active',
      kind: 'custom',
      categoryId: activeTab
    };

    saveLibrary([
      ...widgetLibrary,
      widget
    ]);

    const nextCategories = categories.map(category =>
      category.id === activeTab
        ? {
            ...category,
            widgets: [
              ...category.widgets,
              {
                ...widget,
                categoryId: undefined
              }
            ]
          }
        : category
    );

    saveCategories(nextCategories);

    setForm({
      name: '',
      value: ''
    });
  };

  // Remove widget from dashboard but keep it in the library
  const removeWidget = (categoryId, widgetId) => {
    const nextCategories = categories.map(category =>
      category.id === categoryId
        ? {
            ...category,
            widgets: category.widgets.filter(
              widget => widget.id !== widgetId
            )
          }
        : category
    );

    saveCategories(nextCategories);
  };

  const currentTitle =
    navItems.find(item => item.id === page)?.label || 'Dashboard';

  // Important: show only widgets belonging to the selected tab
  const activeWidgets = widgetLibrary.filter(
    widget => widget.categoryId === activeTab
  );

  // Widgets currently visible on the dashboard
  const selectedIds = new Set(
    categories
      .find(category => category.id === activeTab)
      ?.widgets.map(widget => widget.id) || []
  );

  return (
    <div className="app-shell">

      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">◇</span>
          <span>CNAPP</span>
        </div>

        <nav className="nav-menu" aria-label="Main navigation">
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`nav-item ${page === id ? 'active' : ''}`}
              onClick={() => {
                setPage(id);
                setMobileNavOpen(false);
              }}
            >
              <Icon size={18} strokeWidth={2.4} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>Dashboard System</span>
          <span>Version 1.0</span>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          className="mobile-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">

        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Home <span>/</span> {currentTitle}
          </div>

          <div className="profile">
            <span className="avatar">M</span>
            <span>Admin</span>
          </div>
        </header>

        {page === 'dashboard' && (
          <section className="page-content dashboard-page">

            <div className="dashboard-toolbar">
              <div>
                <h1>CNAPP Dashboard</h1>
                <p>Monitor and manage your security widgets.</p>
              </div>

              <div className="dashboard-actions">

                <label className="search-box">
                  <Search size={17} />

                  <input
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search widgets..."
                  />

                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                    >
                      <X size={15} />
                    </button>
                  )}
                </label>

                <button
                  className="primary-button"
                  onClick={() => openAdd()}
                >
                  <Plus size={16} />
                  Add Widget
                </button>

              </div>
            </div>

            {filteredCategories.length === 0 && (
              <div className="empty-search">
                No widgets found. Try another search term.
              </div>
            )}

            {filteredCategories.map(category => (
              <section className="widget-category" key={category.id}>

                <h2>{category.name}</h2>

                <div className="widget-grid">

                  {category.widgets.map(widget => (
                    <WidgetCard
                      key={widget.id}
                      widget={widget}
                      onRemove={() =>
                        removeWidget(category.id, widget.id)
                      }
                    />
                  ))}

                  <button
                    className="add-widget-tile"
                    onClick={() => openAdd(category.id)}
                  >
                    <Plus size={22} />
                    <span>Add Widget</span>
                  </button>

                </div>
              </section>
            ))}

          </section>
        )}

        {page === 'cloud' && <CloudAccountsPage />}
        {page === 'security' && <SecurityPage />}
        {page === 'settings' && <SettingsPage />}

      </main>

      {/* Add Widget Modal */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >

          <div className="modal widget-modal">

            <div className="modal-header">
              <div>
                <h2>Add Widget</h2>
                <p>
                  Manage, edit and add widgets to your dashboard.
                </p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X />
              </button>
            </div>

            {/* Category tabs */}
            <div className="widget-tabs">
              {widgetTabs.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  className={`widget-tab ${
                    activeTab === tab.id ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Widgets in selected category */}
            <div className="widget-selection-list">

              {activeWidgets.length === 0 && (
                <p className="no-widgets">
                  No widgets available in this category.
                </p>
              )}

              {activeWidgets.map(widget => (
                <div className="widget-edit-row" key={widget.id}>

                  <div className="widget-edit-heading">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(widget.id)}
                      onChange={event =>
                        toggleWidget(
                          activeTab,
                          widget.id,
                          event.target.checked
                        )
                      }
                      aria-label={`Show ${widget.name}`}
                    />

                    <span className="widget-edit-label">
                      {selectedIds.has(widget.id)
                        ? 'Visible on dashboard'
                        : 'Hidden from dashboard'}
                    </span>
                  </div>

                  <label>
                    Widget name

                    <input
                      type="text"
                      value={widget.name}
                      onChange={event =>
                        updateWidget(
                          widget.id,
                          'name',
                          event.target.value
                        )
                      }
                    />
                  </label>

                  <label>
                    Widget content / data

                    <textarea
                      value={widget.value}
                      onChange={event =>
                        updateWidget(
                          widget.id,
                          'value',
                          event.target.value
                        )
                      }
                      rows="2"
                    />
                  </label>

                </div>
              ))}

            </div>

            {/* Add new widget */}
            <form onSubmit={addWidget} className="add-widget-form">

              <h3>Add New Widget</h3>

              <label>
                Widget name

                <input
                  value={form.name}
                  onChange={event =>
                    setForm({
                      ...form,
                      name: event.target.value
                    })
                  }
                  placeholder="Enter widget name"
                  required
                />
              </label>

              <label>
                Widget text

                <textarea
                  value={form.value}
                  onChange={event =>
                    setForm({
                      ...form,
                      value: event.target.value
                    })
                  }
                  placeholder="Enter widget information"
                  rows="2"
                  required
                />
              </label>

              <div className="modal-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModalOpen(false)}
                >
                  Close
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
                  <Plus size={16} />
                  Add Widget
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

function WidgetCard({ widget, onRemove }) {
  return (
    <article className="widget-card">

      <button
        className="remove-widget"
        onClick={onRemove}
        title="Remove widget"
        aria-label={`Remove ${widget.name}`}
      >
        <X size={17} />
      </button>

      <h3>{widget.name}</h3>

      {widget.kind === 'cloud' && (
        <div className="chart-content">
          <div className="donut donut-blue">
            <div className="donut-center">
              <strong>{widget.value}</strong>
              <small>Total</small>
            </div>
          </div>

          <div className="chart-legend">
            <span><i className="blue-dot" />Connected (2)</span>
            <span><i className="light-dot" />Not Connected (2)</span>
          </div>
        </div>
      )}

      {widget.kind === 'risk' && (
        <div className="chart-content">
          <div className="donut donut-risk">
            <div className="donut-center">
              <strong>{widget.value}</strong>
              <small>Total checks</small>
            </div>
          </div>

          <div className="chart-legend">
            <span><i className="red-dot" />Failed (1689)</span>
            <span><i className="yellow-dot" />Warning (680)</span>
            <span><i className="gray-dot" />Not available (36)</span>
            <span><i className="green-dot" />Passed (7254)</span>
          </div>
        </div>
      )}

      {widget.kind === 'empty' && (
        <div className="empty-chart">
          <BarChart3 size={30} />
          <p>{widget.value}</p>
        </div>
      )}

      {(widget.kind === 'riskbar' || widget.kind === 'imagebar') && (
        <div className="bar-content">
          <div className="bar-summary">
            <strong>{widget.value}</strong>
            <span>{widget.detail?.split(' · ')[0]}</span>
          </div>

          <div className={`progress-bar ${widget.kind}`}>
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className="bar-legend">
            <span><i className="red-dot" />Critical</span>
            <span><i className="orange-dot" />High</span>
            <span><i className="yellow-dot" />Medium</span>
            <span><i className="gray-dot" />Low</span>
          </div>
        </div>
      )}

      {(widget.kind === 'custom' || widget.kind === 'summary' || !widget.kind) && (
        <div className="custom-content">
          <span className="custom-icon">
            <Activity size={24} />
          </span>
          <p>{widget.value}</p>
        </div>
      )}

      <span className="status">
        <i /> {widget.status || 'Active'}
      </span>

    </article>
  );
}

function CloudAccountsPage() {
  return (
    <section className="page-content inner-page">

      <div className="center-heading">
        <h1>Cloud Accounts</h1>
        <p>Manage your cloud accounts information.</p>
      </div>

      <h2 className="section-heading">
        Manage and monitor your connected cloud accounts.
      </h2>

      <div className="cloud-grid">
        {['Amazon Web Services', 'Microsoft Azure'].map(name => (
          <article className="cloud-card" key={name}>
            <div className="provider-icon">
              <Cloud size={24} />
            </div>

            <h3>{name}</h3>
            <p>Account Status: Connected</p>

            <span className="status">
              <i /> Active
            </span>
          </article>
        ))}
      </div>

    </section>
  );
}

function SecurityPage() {
  const stats = [
    {
      title: 'Total Security Checks',
      value: '9659',
      caption: 'Active',
      tone: 'green'
    },
    {
      title: 'Total Vulnerabilities',
      value: '1470',
      caption: 'Attention Required',
      tone: 'orange'
    },
    {
      title: 'Security Status',
      value: 'Protected',
      caption: 'Monitoring',
      tone: 'green'
    }
  ];

  return (
    <section className="page-content inner-page">

      <div className="center-heading">
        <h1>Security Center</h1>
        <p>Monitor your security status and vulnerabilities.</p>
      </div>

      <div className="security-stats">
        {stats.map(stat => (
          <article className="security-stat" key={stat.title}>
            <h3>{stat.title}</h3>

            <strong className={stat.value === 'Protected' ? 'protected' : ''}>
              {stat.value}
            </strong>

            <span className={`stat-caption ${stat.tone}`}>
              <i /> {stat.caption}
            </span>
          </article>
        ))}
      </div>

      <div className="security-detail-grid">
        <SecurityDetail
          title="Top 5 Namespace Specific Alerts"
          value="No Graph data available"
          icon={<BarChart3 />}
        />

        <SecurityDetail
          title="Workload Alerts"
          value="No Graph data available"
          icon={<Activity />}
        />

        <SecurityDetail
          title="Image Risk Assessment"
          value="1470 Total Vulnerabilities"
          icon={<AlertTriangle />}
        />

        <SecurityDetail
          title="Image Security Issues"
          value="2 Total Images"
          icon={<ImageIcon />}
        />
      </div>

    </section>
  );
}

function SecurityDetail({ title, value, icon }) {
  return (
    <article className="detail-card">
      <h3>{title}</h3>

      <div className="detail-empty">
        {icon}
        <p>{value}</p>
      </div>

      <span className="status">
        <i /> Active
      </span>
    </article>
  );
}

function SettingsPage() {
  return (
    <section className="page-content inner-page settings-page">

      <div className="center-heading">
        <h1>Settings</h1>
        <p>Manage your dashboard preferences.</p>
      </div>

      <article className="account-panel">
        <h2>Account Information</h2>

        <div className="account-lines">
          <p><span>Username:</span> Admin</p>
          <p><span>Role:</span> Administrator</p>
          <p><span>System Version:</span> 1.0</p>
        </div>
      </article>

    </section>
  );
}