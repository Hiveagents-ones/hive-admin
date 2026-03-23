import { useEffect, useState } from "react";
import { Table, Tag, Input, Avatar } from "antd";
import type { TablePaginationConfig } from "antd";
import { RobotOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { getAgents, type AdminAgent } from "../utils/api";

const sourceLabels: Record<string, string> = {
  predefined: "预定义",
  metaso: "Metaso",
  custom: "自定义",
};

const sourceColors: Record<string, string> = {
  predefined: "blue",
  metaso: "purple",
  custom: "green",
};

export default function Agents() {
  const [data, setData] = useState<AdminAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getAgents({ page: p, search: s })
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
      title: "",
      dataIndex: "avatar",
      width: 44,
      render: (v: string) =>
        v ? <Avatar src={v} size={28} /> : <Avatar icon={<RobotOutlined />} size={28} />,
    },
    { title: "编号", dataIndex: "agent_no", width: 110 },
    { title: "名称", dataIndex: "name" },
    { title: "职责", dataIndex: "duty", ellipsis: true },
    {
      title: "类型",
      dataIndex: "source_type",
      width: 90,
      render: (v: string) => <Tag color={sourceColors[v]}>{sourceLabels[v] ?? v}</Tag>,
    },
    {
      title: "标签",
      dataIndex: "tags",
      width: 160,
      render: (v: string[]) =>
        v && v.length > 0
          ? v.slice(0, 3).map((t) => <Tag key={t} style={{ marginBottom: 2 }}>{t}</Tag>)
          : "-",
    },
    {
      title: "领域",
      dataIndex: "domains",
      width: 140,
      render: (v: string[]) =>
        v && v.length > 0
          ? v.slice(0, 2).map((d) => <Tag key={d} color="blue" style={{ marginBottom: 2 }}>{d}</Tag>)
          : "-",
    },
    {
      title: "租户",
      dataIndex: "tenant_name",
      width: 120,
    },
    {
      title: "费率",
      dataIndex: "cost_per_min",
      width: 80,
      render: (v: string) => `$${parseFloat(v).toFixed(2)}`,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 110,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>Agent 列表</h2>
        <Input.Search
          placeholder="搜索名称/编号/职责"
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
        scroll={{ x: 1000 }}
      />
    </>
  );
}
