import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getPaymentOrders, type AdminPaymentOrder } from "../utils/api";

const methodColors: Record<string, string> = {
  alipay: "blue",
  wechat: "green",
};

const statusColors: Record<string, string> = {
  pending: "orange",
  paid: "green",
  expired: "default",
  failed: "red",
  refunded: "purple",
};

export default function PaymentOrders() {
  const [data, setData] = useState<AdminPaymentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getPaymentOrders({ page: p, search: s })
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
    { title: "订单号", dataIndex: "order_no", width: 180 },
    {
      title: "租户",
      dataIndex: "tenant_name",
      width: 140,
      render: (v: string | null, record: AdminPaymentOrder) =>
        v && record.tenant_id
          ? <Link to={`/tenants/${record.tenant_id}`}>{v}</Link>
          : "-",
    },
    { title: "用户", dataIndex: "username", width: 120 },
    {
      title: "金额 (CNY)",
      dataIndex: "amount_cny",
      width: 110,
      render: (v: string) => `¥${v}`,
    },
    {
      title: "金额 (USD)",
      dataIndex: "amount_usd",
      width: 110,
      render: (v: string) => `$${v}`,
    },
    {
      title: "支付方式",
      dataIndex: "payment_method",
      width: 100,
      render: (v: string) => <Tag color={methodColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={statusColors[v] ?? "default"}>{v}</Tag>,
    },
    { title: "交易号", dataIndex: "trade_no", width: 200, ellipsis: true, render: (v: string) => v || "-" },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 160,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "支付时间",
      dataIndex: "paid_at",
      width: 160,
      render: (v: string | null) => (v ? dayjs(v).format("YYYY-MM-DD HH:mm") : "-"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>支付订单</h2>
        <Input.Search
          placeholder="搜索订单号/交易号"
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
