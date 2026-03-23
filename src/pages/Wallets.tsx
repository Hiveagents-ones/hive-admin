import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getWalletTransactions, type AdminWalletTx } from "../utils/api";

const typeColors: Record<string, string> = {
  deposit: "green",
  deduction: "red",
  refund: "orange",
  adjustment: "blue",
  initial: "purple",
};

const typeLabels: Record<string, string> = {
  deposit: "充值",
  deduction: "扣费",
  refund: "退款",
  adjustment: "调整",
  initial: "初始",
};

export default function Wallets() {
  const [data, setData] = useState<AdminWalletTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getWalletTransactions({ page: p, search: s })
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

  const columns = [
    {
      title: "租户",
      dataIndex: "tenant_name",
      width: 140,
      render: (v: string | null, record: AdminWalletTx) =>
        v && record.tenant_id
          ? <Link to={`/tenants/${record.tenant_id}`}>{v}</Link>
          : "-",
    },
    {
      title: "类型",
      dataIndex: "transaction_type",
      width: 80,
      render: (v: string) => <Tag color={typeColors[v]}>{typeLabels[v] ?? v}</Tag>,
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
      width: 120,
      render: (v: string) => `$${parseFloat(v).toFixed(4)}`,
    },
    { title: "说明", dataIndex: "description", ellipsis: true },
    { title: "来源", dataIndex: "source", width: 100, render: (v: string) => v || "-" },
    {
      title: "执行轮次",
      dataIndex: "execution_round_id",
      width: 100,
      render: (v: string | null) =>
        v ? <Link to={`/executions/${v}`}>{v.slice(0, 8)}...</Link> : "-",
    },
    {
      title: "时间",
      dataIndex: "created_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>钱包流水</h2>
        <Input.Search
          placeholder="搜索租户/说明"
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
    </>
  );
}
