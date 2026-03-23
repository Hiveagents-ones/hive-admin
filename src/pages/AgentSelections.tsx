import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getAgentSelections, type AdminAgentSelection } from "../utils/api";

export default function AgentSelections() {
  const [data, setData] = useState<AdminAgentSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getAgentSelections({ page: p, search: s })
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
      title: "执行轮次",
      dataIndex: "execution_round_id",
      width: 110,
      render: (v: string) => <Link to={`/executions/${v}`}>{v.slice(0, 8)}...</Link>,
    },
    { title: "Agent 名称", dataIndex: "agent_name", ellipsis: true },
    {
      title: "综合得分",
      dataIndex: "total_score",
      width: 100,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: "S_base",
      dataIndex: "s_base_score",
      width: 90,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: "需求匹配",
      dataIndex: "requirement_fit_score",
      width: 100,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: "选中",
      dataIndex: "is_selected",
      width: 90,
      render: (v: boolean) => (
        <Tag color={v ? "green" : "default"}>{v ? "Selected" : "Candidate"}</Tag>
      ),
    },
    {
      title: "冷启动",
      dataIndex: "is_cold_start",
      width: 80,
      render: (v: boolean) => (v ? <Tag color="orange">冷启动</Tag> : "-"),
    },
    { title: "分配角色", dataIndex: "role_assigned", width: 120, ellipsis: true },
    {
      title: "选择顺序",
      dataIndex: "selection_order",
      width: 90,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>Agent 选择记录</h2>
        <Input.Search
          placeholder="搜索 Agent 名称"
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
