import React, { useState } from 'react';
import './Sidebar.css';

export interface MenuItem {
  id: string;
  label: string;
  href?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  children?: MenuItem[];
}

interface SidebarProps {
  items: MenuItem[];
  activeId?: string;
  title?: string;
  onSelect?: (item: MenuItem) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  activeId,
  title = 'Navigation',
  onSelect,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleSubmenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleItemClick = (item: MenuItem, e: React.MouseEvent) => {
    if (item.children && item.children.length > 0) {
      e.preventDefault();
      toggleSubmenu(item.id);
      return;
    }

    item.onClick?.();
    onSelect?.(item);
  };

  const renderMenuItems = (menuList: MenuItem[], depth = 0) => {
    return (
      <ul className={`sidebar-list depth-${depth}`}>
        {menuList.map((item) => {
          const hasChildren = Boolean(item.children && item.children.length > 0);
          const isOpen = Boolean(openMenus[item.id]);
          const isActive = activeId === item.id;

          return (
            <li key={item.id} className="sidebar-item">
              <a
                href={item.href || '#'}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                style={{ paddingLeft: `${16 + depth * 16}px` }}
                onClick={(e) => handleItemClick(item, e)}
              >
                {item.icon && <span className="sidebar-icon">{item.icon}</span>}
                {!collapsed && <span className="sidebar-label">{item.label}</span>}
                {!collapsed && hasChildren && (
                  <span className="sidebar-chevron">{isOpen ? '▾' : '▸'}</span>
                )}
              </a>

              {!collapsed && hasChildren && isOpen && item.children && (
                renderMenuItems(item.children, depth + 1)
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!collapsed && <h2 className="sidebar-title">{title}</h2>}
        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? '☰' : '✕'}
        </button>
      </div>

      <nav className="sidebar-nav">{renderMenuItems(items)}</nav>
    </aside>
  );
};
