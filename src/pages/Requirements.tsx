import { useEffect, useState } from "react";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getRequirements, type AdminRequirement } from "../utils/api";

const statusColors: Record<string, string> = {
  active: "green",
  cancelled: "red",
};

export default function Requirements() {
  const [data, setData] = useState<AdminRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getRequirements({ page: p, search: s })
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
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "内容",
      dataIndex: "content",
      ellipsis: true,
      render: (v: string) => {
        if (!v) return "-";
        return v.length > 80 ? v.slice(0, 80) + "..." : v;
      },
    },
    {
      title: "类型",
      dataIndex: "type",
      width: 100,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={statusColors[v] ?? "default"}>{v}</Tag>,
    },
    { title: "角色", dataIndex: "role", width: 100, render: (v: string) => v || "-" },
    { title: "交付标准数", dataIndex: "delivery_standards_count", width: 110 },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 160,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>需求管理</h2>
        <Input.Search
          placeholder="搜索需求内容"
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
        scroll={{ x: 820 }}
      />
    </>
  );
}
