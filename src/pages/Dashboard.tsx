import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, Col, Row, Statistic, Spin, Alert, List, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  TeamOutlined,
  ProjectOutlined,
  CheckCircleOutlined,
  CloudServerOutlined,
  RocketOutlined,
  DollarOutlined,
  LoadingOutlined,
  CloseCircleOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  getDashboardStats,
  type EnhancedDashboardStats,
  type TrendItem,
  type RecentExecution,
} from "../utils/api";

const execStatusColors: Record<string, string> = {
  pending: "default",
  running: "processing",
  completed: "success",
  failed: "error",
  cancelled: "warning",
};

export default function Dashboard() {
  const [stats, setStats] = useState<EnhancedDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => {
        const enhanced: EnhancedDashboardStats = {
          ...data,
          alerts: (data as EnhancedDashboardStats).alerts ?? [],
          trends: (data as EnhancedDashboardStats).trends ?? { daily_executions: [], daily_cost: [] },
          top_tenants: (data as EnhancedDashboardStats).top_tenants ?? [],
          recent_executions: (data as EnhancedDashboardStats).recent_executions ?? [],
        };
        setStats(enhanced);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", paddingTop: 80 }}>
        <Spin />
      </div>
    );
  }

  if (!stats) {
    return <div style={{ color: "#999" }}>加载失败</div>;
  }

  const cards = [
    {
      title: "用户数",
      value: stats.total_users,
      today: stats.new_users_today,
      icon: <TeamOutlined />,
    },
    {
      title: "租户数",
      value: stats.total_tenants,
      icon: <CloudServerOutlined />,
    },
    {
      title: "项目数",
      value: stats.total_projects,
      today: stats.new_projects_today,
      icon: <ProjectOutlined />,
    },
    {
      title: "执行次数",
      value: stats.total_executions,
      today: stats.executions_today,
      icon: <CheckCircleOutlined />,
    },
  ];

  const statusCards = [
    {
      title: "运行中执行",
      value: stats.running_executions,
      icon: <LoadingOutlined />,
      color: "#faad14",
    },
    {
      title: "失败执行",
      value: stats.failed_executions,
      icon: <CloseCircleOutlined />,
      color: "#ff4d4f",
    },
    {
      title: "累计成本 (USD)",
      value: parseFloat(stats.total_cost_usd),
      today: parseFloat(stats.cost_today_usd),
      todayLabel: "今日",
      prefix: <DollarOutlined />,
      precision: 4,
    },
  ];

  const trendColumns: ColumnsType<TrendItem> = [
    { title: "日期", dataIndex: "date", width: 110 },
    {
      title: "执行数",
      dataIndex: "count",
      width: 80,
      render: (v?: number) => v?.toLocaleString() ?? "-",
    },
    {
      title: "花费 (USD)",
      dataIndex: "cost",
      width: 110,
      render: (v?: string) => v ? `$${parseFloat(v).toFixed(4)}` : "-",
    },
  ];

  const recentExecColumns: ColumnsType<RecentExecution> = [
    {
      title: "项目",
      dataIndex: "project_name",
      ellipsis: true,
      render: (v: string) => v || "-",
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={execStatusColors[v]}>{v}</Tag>,
    },
    {
      title: "成本",
      dataIndex: "total_cost_usd",
      width: 90,
      render: (v: string) => `$${parseFloat(v).toFixed(4)}`,
    },
    {
      title: "时间",
      dataIndex: "started_at",
      width: 120,
      render: (v: string | null) => v ? dayjs(v).format("MM-DD HH:mm") : "-",
    },
    {
      title: "",
      key: "action",
      width: 50,
      render: (_: unknown, r: RecentExecution) => <Link to={`/executions/${r.id}`}>详情</Link>,
    },
  ];

  const mergedTrends: TrendItem[] = [];
  const execMap = new Map<string, TrendItem>();
  for (const item of stats.trends.daily_executions) {
    execMap.set(item.date, item);
  }
  const costMap = new Map<string, TrendItem>();
  for (const item of stats.trends.daily_cost) {
    costMap.set(item.date, item);
  }
  const allDates = new Set([...execMap.keys(), ...costMap.keys()]);
  for (const date of [...allDates].sort()) {
    mergedTrends.push({
      date,
      count: execMap.get(date)?.count,
      cost: costMap.get(date)?.cost,
    });
  }

  return (
    <>
      <h2 style={{ marginTop: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>
        仪表盘
      </h2>

      {stats.alerts.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          {stats.alerts.map((alert, idx) => (
            <Alert
              key={idx}
              type={alert.type}
              message={
                alert.link
                  ? <Link to={alert.link}>{alert.message}{alert.count ? ` (${alert.count})` : ""}</Link>
                  : <span>{alert.message}{alert.count ? ` (${alert.count})` : ""}</span>
              }
              showIcon
              closable
              style={{ marginBottom: 8 }}
            />
          ))}
        </div>
      )}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {cards.map((c) => (
          <Col xs={24} sm={12} lg={6} key={c.title}>
            <Card style={{ border: "1px solid #eee" }}>
              <Statistic
                title={c.title}
                value={c.value}
                prefix={c.icon}
              />
              {c.today !== undefined && (
                <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
                  今日新增 +{c.today}
                </div>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {statusCards.map((c) => (
          <Col xs={24} sm={12} lg={8} key={c.title}>
            <Card style={{ border: "1px solid #eee" }}>
              <Statistic
                title={c.title}
                value={c.value}
                prefix={c.icon ?? c.prefix}
                precision={c.precision}
                valueStyle={c.color ? { color: c.color } : undefined}
              />
              {c.today !== undefined && (
                <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
                  {c.todayLabel ?? "今日新增"} +{c.today}
                </div>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card
            title="7 天趋势"
            style={{ border: "1px solid #eee" }}
            styles={{ body: { padding: "0 16px 16px" } }}
          >
            {mergedTrends.length > 0 ? (
              <Table<TrendItem>
                rowKey="date"
                columns={trendColumns}
                dataSource={mergedTrends}
                pagination={false}
                size="small"
              />
            ) : (
              <div style={{ color: "#999", padding: "24px 0", textAlign: "center" }}>暂无趋势数据</div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card
            title="Top 5 租户"
            style={{ border: "1px solid #eee" }}
            styles={{ body: { padding: "0 16px 16px" } }}
          >
            {stats.top_tenants.length > 0 ? (
              <List
                size="small"
                dataSource={stats.top_tenants}
                renderItem={(item, index) => (
                  <List.Item
                    extra={<span style={{ color: "#999", fontSize: 12 }}>${parseFloat(item.total_cost).toFixed(2)}</span>}
                  >
                    <List.Item.Meta
                      title={
                        <span>
                          <span style={{ color: "#999", marginRight: 8 }}>#{index + 1}</span>
                          <Link to={`/tenants/${item.id}`}>{item.name}</Link>
                        </span>
                      }
                      description={`${item.project_count} 个项目`}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ color: "#999", padding: "24px 0", textAlign: "center" }}>暂无数据</div>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card
            title="最近执行"
            style={{ border: "1px solid #eee" }}
            styles={{ body: { padding: "0 16px 16px" } }}
          >
            {stats.recent_executions.length > 0 ? (
              <Table<RecentExecution>
                rowKey="id"
                columns={recentExecColumns}
                dataSource={stats.recent_executions}
                pagination={false}
                size="small"
              />
            ) : (
              <div style={{ color: "#999", padding: "24px 0", textAlign: "center" }}>暂无执行记录</div>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} lg={8}>
          <Card style={{ border: "1px solid #eee" }}>
            <Statistic
              title="活跃项目"
              value={stats.active_projects}
              prefix={<PlayCircleOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card style={{ border: "1px solid #eee" }}>
            <Statistic
              title="Agent 数"
              value={stats.total_agents}
              prefix={<RocketOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
}
