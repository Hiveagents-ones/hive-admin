import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getConversations, type AdminConversation } from "../utils/api";

export default function Conversations() {
  const [data, setData] = useState<AdminConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getConversations({ page: p, search: s })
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
      title: "项目",
      dataIndex: "project_name",
      width: 160,
      ellipsis: true,
      render: (v: string | null, record: AdminConversation) =>
        v && record.project_id
          ? <Link to={`/projects/${record.project_id}`}>{v}</Link>
          : "-",
    },
    { title: "标题", dataIndex: "title", width: 200, ellipsis: true },
    {
      title: "来源",
      dataIndex: "source_type",
      width: 100,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "首条消息",
      dataIndex: "first_user_message",
      ellipsis: true,
      render: (v: string) => {
        if (!v) return "-";
        return v.length > 60 ? v.slice(0, 60) + "..." : v;
      },
    },
    { title: "消息数", dataIndex: "message_count", width: 80 },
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
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>会话管理</h2>
        <Input.Search
          placeholder="搜索标题"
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
        scroll={{ x: 860 }}
      />
    </>
  );
}
