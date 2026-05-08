import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Descriptions,
  Tag,
  Tabs,
  Spin,
  Breadcrumb,
  Button,
  Table,
  Modal,
  InputNumber,
  Input,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import RelatedTable from "../components/RelatedTable";
import {
  getTenantSummary,
  getTenantCostBreakdown,
  adjustTenantBalance,
  getProjects,
  getUsers,
  getWalletTransactions,
  getPaymentOrders,
  getExecutions,
  type TenantSummary,
  type TenantCostBreakdown,
  type CostBreakdownItem,
  type ModelCostItem,
  type AdminProject,
  type AdminUser,
  type AdminWalletTx,
  type AdminPaymentOrder,
  type AdminExecution,
} from "../utils/api";

const tierColors: Record<string, string> = {
  free: "default",
  team: "blue",
  business: "gold",
};

const statusColors: Record<string, string> = {
  draft: "default",
  in_progress: "processing",
  completed: "success",
  cancelled: "error",
};

const execStatusColors: Record<string, string> = {
  pending: "default",
  running: "processing",
  completed: "success",
  failed: "error",
  cancelled: "warning",
};

const txTypeColors: Record<string, string> = {
  deposit: "green",
  deduction: "red",
  refund: "orange",
  adjustment: "blue",
  initial: "purple",
};

const txTypeLabels: Record<string, string> = {
  deposit: "充值",
  deduction: "扣费",
  refund: "退款",
  adjustment: "调整",
  initial: "初始",
};

const paymentStatusColors: Record<string, string> = {
  pending: "orange",
  paid: "green",
  expired: "default",
  failed: "red",
  refunded: "purple",
};

export default function TenantDetail() {
  const { id } = useParams<{ id: string }>();
  const [summary, setSummary] = useState<TenantSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState<number>(0);
  const [desc, setDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchSummary = () => {
    if (!id) return;
    setLoading(true);
    getTenantSummary(id)
      .then(({ data }) => setSummary(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSummary();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdjust = () => {
    setAmount(0);
    setDesc("");
    setModalOpen(true);
  };

  const submitAdjust = async () => {
    if (!id || amount === 0) return;
    setSubmitting(true);
    try {
      await adjustTenantBalance(id, String(amount), desc);
      message.success("余额调整成功");
      setModalOpen(false);
      fetchSummary();
    } catch {
      message.error("调整失败");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", paddingTop: 80 }}><Spin /></div>;
  }

  if (!summary) {
    return <div style={{ color: "#999" }}>加载失败</div>;
  }

  const projectColumns: ColumnsType<AdminProject> = [
    {
      title: "项目名",
      dataIndex: "name",
      ellipsis: true,
      render: (v: string, r: AdminProject) => <Link to={`/projects/${r.id}`}>{v}</Link>,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={statusColors[v]}>{v}</Tag>,
    },
    {
      title: "成本",
      dataIndex: "total_cost",
      width: 90,
      render: (v: string) => `$${parseFloat(v).toFixed(2)}`,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 110,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD"),
    },
  ];

  const userColumns: ColumnsType<AdminUser> = [
    { title: "用户名", dataIndex: "username", width: 140 },
    { title: "邮箱", dataIndex: "email", ellipsis: true, render: (v: string) => v || "-" },
    {
      title: "角色",
      dataIndex: "tenant_role",
      width: 80,
      render: (v: string | null) => v ? <Tag>{v}</Tag> : "-",
    },
    {
      title: "状态",
      dataIndex: "is_active",
      width: 60,
      render: (v: boolean) => v ? <Tag color="green">启用</Tag> : <Tag color="red">禁用</Tag>,
    },
    {
      title: "注册时间",
      dataIndex: "date_joined",
      width: 110,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD"),
    },
  ];

  const walletColumns: ColumnsType<AdminWalletTx> = [
    {
      title: "类型",
      dataIndex: "transaction_type",
      width: 80,
      render: (v: string) => <Tag color={txTypeColors[v]}>{txTypeLabels[v] ?? v}</Tag>,
    },
    {
      title: "金额",
      dataIndex: "amount",
      width: 120,
      render: (v: string) => {
        const n = parseFloat(v);
        return (
          <span style={{ color: n >= 0 ? "#52c41a" : "#ff4d4f", fontWeight: 500 }}>
            {n >= 0 ? "+" : ""}{n.toFixed(4)}
          </span>
        );
      },
    },
    {
      title: "余额",
      dataIndex: "balance_after",
      width: 110,
      render: (v: string) => `¥${parseFloat(v).toFixed(4)}`,
    },
    { title: "说明", dataIndex: "description", ellipsis: true },
    {
      title: "时间",
      dataIndex: "created_at",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  const paymentColumns: ColumnsType<AdminPaymentOrder> = [
    { title: "订单号", dataIndex: "order_no", width: 180 },
    {
      title: "金额 (CNY)",
      dataIndex: "amount_cny",
      width: 100,
      render: (v: string) => `¥${v}`,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 80,
      render: (v: string) => <Tag color={paymentStatusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  const executionColumns: ColumnsType<AdminExecution> = [
    {
      title: "轮次",
      dataIndex: "round_number",
      width: 60,
      render: (v: number, r: AdminExecution) => <Link to={`/executions/${r.id}`}>#{v}</Link>,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={execStatusColors[v]}>{v}</Tag>,
    },
    { title: "项目", dataIndex: "project_name", ellipsis: true, render: (v: string | null) => v ?? "-" },
    {
      title: "成本",
      dataIndex: "total_cost_usd",
      width: 90,
      render: (v: string) => `$${parseFloat(v).toFixed(4)}`,
    },
    {
      title: "开始",
      dataIndex: "started_at",
      width: 130,
      render: (v: string | null) => v ? dayjs(v).format("MM-DD HH:mm:ss") : "-",
    },
  ];

  return (
    <>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/tenants">租户管理</Link> },
          { title: summary.name },
        ]}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>{summary.name}</h2>
        <Button onClick={openAdjust}>调额</Button>
      </div>

      <Descriptions bordered size="small" column={{ xs: 1, sm: 2, lg: 3 }}>
        <Descriptions.Item label="名称">{summary.name}</Descriptions.Item>
        <Descriptions.Item label="Slug">{summary.slug}</Descriptions.Item>
        <Descriptions.Item label="层级">
          <Tag color={tierColors[summary.tier] ?? "default"}>{summary.tier}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="状态">
          {summary.is_active ? <Tag color="green">活跃</Tag> : <Tag>停用</Tag>}
        </Descriptions.Item>
        <Descriptions.Item label="余额 (CNY)">¥{parseFloat(summary.wallet_balance).toFixed(2)}</Descriptions.Item>
        <Descriptions.Item label="透支额度">¥{parseFloat(summary.overdraft_limit).toFixed(2)}</Descriptions.Item>
        <Descriptions.Item label="用户数">{summary.user_count}</Descriptions.Item>
        <Descriptions.Item label="项目数">{summary.project_count}</Descriptions.Item>
        <Descriptions.Item label="执行次数">{summary.execution_count}</Descriptions.Item>
        <Descriptions.Item label="累计成本">${parseFloat(summary.total_cost_usd).toFixed(4)}</Descriptions.Item>
        <Descriptions.Item label="创建时间">{dayjs(summary.created_at).format("YYYY-MM-DD HH:mm")}</Descriptions.Item>
      </Descriptions>

      <Tabs
        style={{ marginTop: 24 }}
        items={[
          {
            key: "overview",
            label: "概览",
            children: <OverviewTab tenantId={id!} />,
          },
          {
            key: "projects",
            label: "项目",
            children: (
              <RelatedTable<AdminProject>
                fetchFn={getProjects}
                filterKey="tenant"
                filterValue={id!}
                columns={projectColumns}
                searchPlaceholder="搜索项目名称"
              />
            ),
          },
          {
            key: "users",
            label: "用户",
            children: (
              <RelatedTable<AdminUser>
                fetchFn={getUsers}
                filterKey="tenant"
                filterValue={id!}
                columns={userColumns}
                searchPlaceholder="搜索用户名"
              />
            ),
          },
          {
            key: "finance",
            label: "财务",
            children: (
              <>
                <h4 style={{ marginTop: 0, marginBottom: 12, color: "#222" }}>钱包流水</h4>
                <RelatedTable<AdminWalletTx>
                  fetchFn={getWalletTransactions}
                  filterKey="tenant"
                  filterValue={id!}
                  columns={walletColumns}
                />
                <h4 style={{ marginTop: 24, marginBottom: 12, color: "#222" }}>支付订单</h4>
                <RelatedTable<AdminPaymentOrder>
                  fetchFn={getPaymentOrders}
                  filterKey="tenant"
                  filterValue={id!}
                  columns={paymentColumns}
                />
              </>
            ),
          },
          {
            key: "executions",
            label: "执行",
            children: (
              <RelatedTable<AdminExecution>
                fetchFn={getExecutions}
                filterKey="tenant"
                filterValue={id!}
                columns={executionColumns}
                searchPlaceholder="搜索项目名称"
              />
            ),
          },
        ]}
      />

      <Modal
        title={`调整余额 — ${summary.name}`}
        open={modalOpen}
        onOk={submitAdjust}
        onCancel={() => setModalOpen(false)}
        confirmLoading={submitting}
        okText="确认"
        cancelText="取消"
      >
        <div style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 4, color: "#666" }}>
            当前余额: ¥{parseFloat(summary.wallet_balance).toFixed(2)}
          </div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={{ display: "block", marginBottom: 4 }}>调整金额 (正数充值/负数扣减)</label>
          <InputNumber
            value={amount}
            onChange={(v) => setAmount(v ?? 0)}
            step={1}
            style={{ width: "100%" }}
            placeholder="例如 10 或 -5"
          />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: 4 }}>备注</label>
          <Input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="调整原因"
          />
        </div>
      </Modal>
    </>
  );
}

function OverviewTab({ tenantId }: { tenantId: string }) {
  const [data, setData] = useState<TenantCostBreakdown | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTenantCostBreakdown(tenantId)
      .then(({ data: d }) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tenantId]);

  if (loading) {
    return <div style={{ textAlign: "center", paddingTop: 40 }}><Spin /></div>;
  }

  if (!data) {
    return <div style={{ color: "#999" }}>暂无数据</div>;
  }

  const projectCostColumns: ColumnsType<CostBreakdownItem> = [
    { title: "项目名称", dataIndex: "project_name", ellipsis: true },
    {
      title: "花费 (USD)",
      dataIndex: "total_cost",
      width: 120,
      render: (v: string) => `$${parseFloat(v).toFixed(4)}`,
    },
    { title: "执行次数", dataIndex: "execution_count", width: 100 },
  ];

  const modelCostColumns: ColumnsType<ModelCostItem> = [
    { title: "模型名称", dataIndex: "model_name", ellipsis: true },
    {
      title: "总 Tokens",
      dataIndex: "total_tokens",
      width: 120,
      render: (v: number) => v.toLocaleString(),
    },
    {
      title: "花费 (USD)",
      dataIndex: "total_cost",
      width: 120,
      render: (v: string) => `$${parseFloat(v).toFixed(4)}`,
    },
  ];

  return (
    <>
      <h4 style={{ marginTop: 0, marginBottom: 12, color: "#222" }}>按项目花费</h4>
      <Table<CostBreakdownItem>
        rowKey="project_name"
        columns={projectCostColumns}
        dataSource={data.by_project}
        pagination={false}
        size="small"
      />
      <h4 style={{ marginTop: 24, marginBottom: 12, color: "#222" }}>按模型花费</h4>
      <Table<ModelCostItem>
        rowKey="model_name"
        columns={modelCostColumns}
        dataSource={data.by_model}
        pagination={false}
        size="small"
      />
    </>
  );
}
