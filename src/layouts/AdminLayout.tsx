import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Dropdown } from "antd";
import {
  DashboardOutlined,
  TeamOutlined,
  CloudServerOutlined,
  ProjectOutlined,
  RobotOutlined,
  ThunderboltOutlined,
  WalletOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  KeyOutlined,
  MessageOutlined,
  FileOutlined,
  CheckCircleOutlined,
  BarChartOutlined,
  EyeOutlined,
  BulbOutlined,
  OrderedListOutlined,
  PlayCircleOutlined,
  CodeOutlined,
  FileTextOutlined,
  HighlightOutlined,
  AlertOutlined,
  BellOutlined,
  DollarOutlined,
  LineChartOutlined,
  ClockCircleOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import OnesLogo from "../components/OnesLogo";
import { useAuth } from "../store/useAuth";

const { Header, Sider, Content } = Layout;

const menuItems: MenuProps["items"] = [
  {
    key: "/dashboard",
    icon: <DashboardOutlined />,
    label: "仪表盘",
  },
  {
    key: "tenant-user",
    icon: <CloudServerOutlined />,
    label: "租户与用户",
    children: [
      { key: "/tenants", icon: <CloudServerOutlined />, label: "租户" },
      { key: "/users", icon: <UserOutlined />, label: "用户" },
      { key: "/invitation-codes", icon: <KeyOutlined />, label: "邀请码" },
    ],
  },
  {
    key: "project-exec",
    icon: <ProjectOutlined />,
    label: "项目与执行",
    children: [
      { key: "/projects", icon: <ProjectOutlined />, label: "项目" },
      { key: "/executions", icon: <ThunderboltOutlined />, label: "执行" },
    ],
  },
  {
    key: "finance",
    icon: <WalletOutlined />,
    label: "财务",
    children: [
      { key: "/wallets", icon: <WalletOutlined />, label: "钱包流水" },
      { key: "/payment-orders", icon: <DollarOutlined />, label: "支付订单" },
      { key: "/usage-records", icon: <LineChartOutlined />, label: "用量记录" },
    ],
  },
  {
    key: "system",
    icon: <SettingOutlined />,
    label: "系统",
    children: [
      { key: "/agents", icon: <RobotOutlined />, label: "Agent" },
      { key: "/llm-profiles", icon: <CloudServerOutlined />, label: "LLM Profiles" },
      { key: "/llm-configs", icon: <ThunderboltOutlined />, label: "LLM 配置" },
      { key: "/tickets", icon: <AlertOutlined />, label: "工单" },
      { key: "/notifications", icon: <BellOutlined />, label: "通知管理" },
    ],
  },
  {
    key: "advanced",
    icon: <SettingOutlined />,
    label: "高级",
    children: [
      { key: "/social-accounts", icon: <TeamOutlined />, label: "社交账号" },
      { key: "/conversations", icon: <MessageOutlined />, label: "对话" },
      { key: "/messages", icon: <MessageOutlined />, label: "消息" },
      { key: "/requirements", icon: <CheckCircleOutlined />, label: "需求" },
      { key: "/files", icon: <FileOutlined />, label: "文件" },
      { key: "/team-members", icon: <TeamOutlined />, label: "团队分配" },
      { key: "/tasks", icon: <OrderedListOutlined />, label: "任务" },
      { key: "/agent-selections", icon: <BarChartOutlined />, label: "Agent 选型" },
      { key: "/execution-artifacts", icon: <CodeOutlined />, label: "执行产物" },
      { key: "/execution-logs", icon: <FileTextOutlined />, label: "执行日志" },
      { key: "/execution-progress", icon: <PlayCircleOutlined />, label: "执行进度" },
      { key: "/execution-records", icon: <BarChartOutlined />, label: "执行记录" },
      { key: "/timeline-events", icon: <ClockCircleOutlined />, label: "时间线" },
      { key: "/design-sessions", icon: <HighlightOutlined />, label: "设计会话" },
      { key: "/preview-sessions", icon: <EyeOutlined />, label: "预览会话" },
      { key: "/user-assistants", icon: <BulbOutlined />, label: "助手配置" },
      { key: "/assistant-memories", icon: <MessageOutlined />, label: "记忆条目" },
    ],
  },
];

// detail path -> list path mapping for menu highlight
const detailPrefixes: [string, string, string][] = [
  // [pathPrefix, listPath, menuGroupKey]
  ["/tenants/", "/tenants", "tenant-user"],
  ["/projects/", "/projects", "project-exec"],
  ["/executions/", "/executions", "project-exec"],
];

function getSelectedKey(pathname: string): string {
  for (const [prefix, listPath] of detailPrefixes) {
    if (pathname.startsWith(prefix) && pathname !== listPath) {
      return listPath;
    }
  }
  return pathname;
}

function getOpenKeys(pathname: string): string[] {
  // Check detail pages first
  for (const [prefix, , groupKey] of detailPrefixes) {
    if (pathname.startsWith(prefix)) {
      return [groupKey];
    }
  }
  // Check regular menu items
  for (const item of menuItems ?? []) {
    if (item && "children" in item && item.children) {
      for (const child of item.children) {
        if (child && "key" in child && child.key === pathname) {
          return [item.key as string];
        }
      }
    }
  }
  return [];
}

export default function AdminLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [openKeys, setOpenKeys] = useState<string[]>(getOpenKeys(location.pathname));
  const navigate = useNavigate();
  const { username, logout } = useAuth();

  const onMenuClick: MenuProps["onClick"] = ({ key }) => {
    navigate(key);
  };

  const onOpenChange = (keys: string[]) => {
    setOpenKeys(keys);
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "退出登录",
      onClick: logout,
    },
  ];

  return (
    <Layout style={{ height: "100vh" }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={220}
        style={{ borderRight: "1px solid #eee", overflow: "auto", height: "100vh" }}
      >
        {/* Logo */}
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            borderBottom: "1px solid #eee",
            padding: "0 16px",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          <OnesLogo collapsed={collapsed} color="#222" size={4} />
          {!collapsed && (
            <span
              style={{
                fontSize: 13,
                color: "#999",
                fontWeight: 400,
                letterSpacing: 1,
              }}
            >
              Admin
            </span>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[getSelectedKey(location.pathname)]}
          openKeys={collapsed ? [] : openKeys}
          onOpenChange={onOpenChange}
          items={menuItems}
          onClick={onMenuClick}
          style={{ border: "none", marginTop: 8 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #eee",
          }}
        >
          {collapsed ? (
            <MenuUnfoldOutlined
              style={{ fontSize: 16, cursor: "pointer", color: "#666" }}
              onClick={() => setCollapsed(false)}
            />
          ) : (
            <MenuFoldOutlined
              style={{ fontSize: 16, cursor: "pointer", color: "#666" }}
              onClick={() => setCollapsed(true)}
            />
          )}

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <span
              style={{
                cursor: "pointer",
                color: "#666",
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <UserOutlined />
              {username}
            </span>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, padding: 24, background: "#fff", borderRadius: 4, overflow: "auto" }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
