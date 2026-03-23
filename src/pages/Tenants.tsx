import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input, Modal, InputNumber, message } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import {
  getTenants,
  adjustTenantBalance,
  type AdminTenant,
} from "../utils/api";

const tierColors: Record<string, string> = {
  free: "default",
  team: "blue",
  business: "gold",
};

export default function Tenants() {
  const [data, setData] = useState<AdminTenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  // 充值弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<AdminTenant | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [desc, setDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getTenants({ page: p, search: s })
      .then(({ data: res }) => {
        setData(res.results);
        setTotal(res.count);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const p = pagination.current ?? 1;
    setPage(p);
    fetchData(p);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    fetchData(1, value);
  };

  const openAdjust = (record: AdminTenant) => {
    setSelected(record);
    setAmount(0);
    setDesc("");
    setModalOpen(true);
  };

  const submitAdjust = async () => {
    if (!selected || amount === 0) return;
    setSubmitting(true);
    try {
      await adjustTenantBalance(selected.id, String(amount), desc);
      message.success("余额调整成功");
      setModalOpen(false);
      fetchData();
    } catch {
      message.error("调整失败");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: "名称",
      dataIndex: "name",
      render: (v: string, record: AdminTenant) => <Link to={`/tenants/${record.id}`}>{v}</Link>,
    },
    { title: "Slug", dataIndex: "slug", width: 140 },
    {
      title: "层级",
      dataIndex: "tier",
      width: 80,
      render: (v: string) => <Tag color={tierColors[v] ?? "default"}>{v}</Tag>,
    },
    { title: "用户", dataIndex: "user_count", width: 60 },
    { title: "项目", dataIndex: "project_count", width: 60 },
    {
      title: "余额 (USD)",
      dataIndex: "wallet_balance",
      width: 120,
      render: (v: string) => `$${parseFloat(v).toFixed(2)}`,
    },
    {
      title: "透支额度",
      dataIndex: "overdraft_limit",
      width: 100,
      render: (v: string) => `$${parseFloat(v).toFixed(2)}`,
    },
    {
      title: "状态",
      dataIndex: "is_active",
      width: 60,
      render: (v: boolean) => v ? <Tag color="green">活跃</Tag> : <Tag>停用</Tag>,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      render: (v: string) => dayjs(v).format("YYYY-MM-DD"),
    },
    {
      title: "操作",
      width: 80,
      render: (_: unknown, record: AdminTenant) => (
        <a onClick={() => openAdjust(record)}>调额</a>
      ),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>租户管理</h2>
        <Input.Search
          placeholder="搜索租户名称"
          allowClear
          onSearch={handleSearch}
          style={{ width: 260 }}
        />
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{ current: page, total, pageSize: 20, showSizeChanger: false, showTotal: (t) => `共 ${t} 条` }}
        onChange={handleTableChange}
        size="small"
      />

      <Modal
        title={`调整余额 — ${selected?.name ?? ""}`}
        open={modalOpen}
        onOk={submitAdjust}
        onCancel={() => setModalOpen(false)}
        confirmLoading={submitting}
        okText="确认"
        cancelText="取消"
      >
        <div style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 4, color: "#666" }}>当前余额: ${selected ? parseFloat(selected.wallet_balance).toFixed(2) : "0.00"}</div>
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
